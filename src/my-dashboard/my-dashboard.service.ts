import { Injectable, HttpException, HttpStatus } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import axios from "axios";
import { GetFaturamentoDto } from "./dto/get-faturamento.dto";
import { PurchasesService } from "../@marvee/purchases/purchases.service";

@Injectable()
export class MyDashboardService {
  constructor(
    private readonly configService: ConfigService,
    private readonly purchasesService: PurchasesService
  ) {}

  async getFaturamento(queryParams: GetFaturamentoDto) {
    try {
      // Obter a URL do webhook do .env
      const webhookUrl = this.configService.get<string>("URL_WEBHOOK_N8N");

      if (!webhookUrl) {
        throw new HttpException(
          {
            message: "URL_WEBHOOK_N8N deve estar configurado no .env",
            statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
          },
          HttpStatus.INTERNAL_SERVER_ERROR
        );
      }

      // Obter o token do n8n do .env
      const n8nToken = this.configService.get<string>("N8N_TOKEN");

      if (!n8nToken) {
        throw new HttpException(
          {
            message: "N8N_TOKEN deve estar configurado no .env",
            statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
          },
          HttpStatus.INTERNAL_SERVER_ERROR
        );
      }

      // Construir a query string
      let queryString: string;
      const params: string[] = [];

      // Tratar status - pode ser string ou array
      // Se não for fornecido, não adicionar filtro de status (buscar todos)
      if (queryParams.status !== undefined && queryParams.status !== null) {
        if (Array.isArray(queryParams.status)) {
          // Se for array, montar como status[]=valor1&status[]=valor2
          queryParams.status.forEach((status) => {
            params.push(`status[]=${encodeURIComponent(status)}`);
          });
        } else if (queryParams.status === "previsto") {
          // Se status for "previsto", montar como: status[]=autorizado&status=aguardando_emissao
          params.push("status[]=autorizado");
          params.push("status=aguardando_emissao");
        } else if (queryParams.status !== "") {
          // Para outros status (string única), usar status normal
          params.push(`status=${encodeURIComponent(queryParams.status)}`);
        }
      }

      // Adicionar os outros parâmetros
      params.push(`dateStart=${encodeURIComponent(queryParams.dateStart)}`);
      params.push(`dateEnd=${encodeURIComponent(queryParams.dateEnd)}`);
      params.push("page=1");
      params.push("pageSize=1000");
      params.push("sort[0][0]=name");
      params.push("sort[0][1]=asc");

      // Adicionar cost_center_ids se fornecido
      if (queryParams.cost_center_ids) {
        params.push(
          `cost_center_ids=${encodeURIComponent(queryParams.cost_center_ids)}`
        );
      }

      queryString = params.join("&");

      // Construir a URL completa
      const url = `${webhookUrl}/meu-dashboard/faturamento`;

      // Preparar o payload com a query string montada (com ? no início)
      const payload = {
        params: `?${queryString}`,
      };

      // Preparar os headers com o token
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
        Accept: "application/json",
        token: n8nToken,
      };

      // Fazer a requisição POST para o webhook do n8n
      const response = await axios.post(url, payload, {
        headers,
      });

      return {
        success: true,
        data: response.data,
      };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status
          ? Number(error.response.status)
          : HttpStatus.INTERNAL_SERVER_ERROR;

        // Tratamento especial para erro 404 do n8n (webhook não registrado)
        if (
          status === 404 &&
          error.response?.data?.message?.includes("not registered")
        ) {
          throw new HttpException(
            {
              message:
                "Webhook não encontrado no n8n. Verifique se o workflow está ativo e se o caminho do webhook está correto.",
              statusCode: HttpStatus.NOT_FOUND,
              error: {
                ...error.response?.data,
                hint: "O workflow deve estar ativo no n8n para que o webhook funcione em produção. Ative o workflow usando o toggle no canto superior direito do editor.",
              },
            },
            HttpStatus.NOT_FOUND
          );
        }

        const message =
          error.response?.data?.message ||
          error.message ||
          "Erro ao consultar faturamento no n8n";

        throw new HttpException(
          {
            message,
            statusCode: status,
            error: error.response?.data || error.message,
          },
          status
        );
      }

      // Se for um HttpException (como do webhookUrl), re-lançar
      if (error instanceof HttpException) {
        throw error;
      }

      throw new HttpException(
        {
          message: "Erro inesperado ao consultar faturamento",
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  async getDetailsFaturamentoMensal(
    mes: number,
    year: number,
    cost_center_id?: number
  ) {
    try {
      // Validar mês (1-12)
      if (mes < 1 || mes > 12) {
        throw new HttpException(
          {
            message: "Mês deve ser um número entre 1 e 12",
            statusCode: HttpStatus.BAD_REQUEST,
          },
          HttpStatus.BAD_REQUEST
        );
      }

      // Calcular ano vigente: 01/01 até 31/12 do ano fornecido
      const dateStart = `${year}-01-01T00:00:00.000Z`;
      const dateEnd = `${year}-12-31T23:59:59.999Z`;

      // Buscar dados de faturamento
      const faturamentoParams: GetFaturamentoDto = {
        dateStart,
        dateEnd,
        cost_center_ids: cost_center_id ? String(cost_center_id) : undefined,
        // Não passar status - buscar todos e filtrar no processamento
      };

      const faturamentoData = await this.getFaturamento(faturamentoParams);

      // Processar e filtrar por mês
      const details = this.processDetailsFaturamentoMensal(
        faturamentoData,
        mes,
        cost_center_id
      );

      return {
        success: true,
        data: details,
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      throw new HttpException(
        {
          message:
            "Erro inesperado ao consultar detalhes de faturamento mensal",
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  private processDetailsFaturamentoMensal(
    faturamentoData: any,
    mes: number,
    cost_center_id?: number
  ) {
    // Processar dados de faturamento
    let items: any[] = [];

    if (faturamentoData?.success) {
      if (Array.isArray(faturamentoData.data?.data)) {
        items = faturamentoData.data.data;
      } else if (Array.isArray(faturamentoData.data)) {
        items = faturamentoData.data;
      }
    } else if (Array.isArray(faturamentoData?.data)) {
      items = faturamentoData.data;
    } else if (Array.isArray(faturamentoData)) {
      items = faturamentoData;
    }

    const details: any[] = [];

    for (const item of items) {
      // 1. Filtrar apenas com status "autorizado"
      if (item.status !== "autorizado") {
        continue;
      }

      // 2. Obter data_emissao para verificar o mês
      if (!item.data_emissao) {
        continue;
      }

      const itemDate = new Date(item.data_emissao);
      if (isNaN(itemDate.getTime())) {
        continue;
      }

      // Verificar se o mês do item corresponde ao mês solicitado
      // mes vem como 1-12, getMonth() retorna 0-11
      if (itemDate.getMonth() + 1 !== mes) {
        continue;
      }

      // 3. Processar cost_centers
      if (
        !item.document?.cost_centers ||
        !Array.isArray(item.document.cost_centers)
      ) {
        continue;
      }

      let itemValue = 0;
      const costCentersDetails: any[] = [];

      if (cost_center_id !== undefined && cost_center_id !== null) {
        // Filtrar por cost_center_id
        for (const costCenter of item.document.cost_centers) {
          if (costCenter.id === cost_center_id) {
            const costCenterValue = parseFloat(String(costCenter.value || 0));
            if (!isNaN(costCenterValue) && costCenterValue > 0) {
              itemValue += costCenterValue;
              costCentersDetails.push({
                id: costCenter.id,
                name: costCenter.name,
                percentage: costCenter.percentage,
                value: costCenterValue,
              });
            }
          }
        }
      } else {
        // Sem filtro, incluir todos os cost_centers
        for (const costCenter of item.document.cost_centers) {
          const costCenterValue = parseFloat(String(costCenter.value || 0));
          if (!isNaN(costCenterValue) && costCenterValue > 0) {
            itemValue += costCenterValue;
            costCentersDetails.push({
              id: costCenter.id,
              name: costCenter.name,
              percentage: costCenter.percentage,
              value: costCenterValue,
            });
          }
        }
      }

      // Adicionar apenas itens que têm valor após filtrar cost_centers
      if (itemValue > 0) {
        details.push({
          id: item.id,
          nfse_number: item.nfse_number,
          status: item.status,
          data_emissao: item.data_emissao,
          value: item.value,
          services_value: item.services_value,
          url_danfse: item.url_danfse,
          document: {
            id: item.document?.id,
            code: item.document?.code,
            generation_date: item.document?.generation_date,
            situation: item.document?.situation,
            category: item.document?.category,
          },
          people: item.people,
          cost_centers: costCentersDetails,
          item_value: Math.round(itemValue * 100) / 100, // Valor do item após filtrar cost_centers
        });
      }
    }

    return details;
  }

  async getResumeFaturamentoMensal(year: number, cost_center_id?: number) {
    try {
      // Calcular ano vigente: 01/01 até 31/12 do ano fornecido
      const dateStart = `${year}-01-01T00:00:00.000Z`;
      const dateEnd = `${year}-12-31T23:59:59.999Z`;

      // Buscar dados de faturamento
      const faturamentoParams: GetFaturamentoDto = {
        dateStart,
        dateEnd,
        cost_center_ids: cost_center_id ? String(cost_center_id) : undefined,
        // Não passar status - buscar todos e filtrar no processamento
      };

      const faturamentoData = await this.getFaturamento(faturamentoParams);

      // Processar e agrupar por mês
      const monthlyData = this.processResumeFaturamentoMensal(
        faturamentoData,
        cost_center_id
      );

      return {
        success: true,
        data: monthlyData,
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      throw new HttpException(
        {
          message: "Erro inesperado ao consultar resumo de faturamento mensal",
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  private processResumeFaturamentoMensal(
    faturamentoData: any,
    cost_center_id?: number
  ) {
    // Inicializar array com 12 meses (Janeiro a Dezembro)
    const months = [
      "Jan",
      "Fev",
      "Mar",
      "Abr",
      "Mai",
      "Jun",
      "Jul",
      "Ago",
      "Set",
      "Out",
      "Nov",
      "Dez",
    ];

    const monthlyTotals = months.map((mes, index) => ({
      mes,
      mesNumero: index + 1, // Mês de 1 a 12
      value: 0,
    }));

    // Processar dados de faturamento
    // Tentar diferentes estruturas de resposta
    let items: any[] = [];

    if (faturamentoData?.success) {
      // Tentar faturamentoData.data.data (estrutura mais comum)
      if (Array.isArray(faturamentoData.data?.data)) {
        items = faturamentoData.data.data;
      }
      // Tentar faturamentoData.data (se for array direto)
      else if (Array.isArray(faturamentoData.data)) {
        items = faturamentoData.data;
      }
    }
    // Se não tiver success, tentar outras estruturas
    else if (Array.isArray(faturamentoData?.data)) {
      items = faturamentoData.data;
    } else if (Array.isArray(faturamentoData)) {
      items = faturamentoData;
    }

    for (const item of items) {
      // 1. Filtrar apenas com status "autorizado"
      if (item.status !== "autorizado") {
        continue;
      }

      // 2. Obter data_emissao para determinar o mês
      if (!item.data_emissao) {
        continue;
      }

      const itemDate = new Date(item.data_emissao);
      if (isNaN(itemDate.getTime())) {
        continue;
      }

      // Obter mês (0-11) - não precisa verificar ano pois a API já filtra por data
      const monthIndex = itemDate.getMonth();

      // 3. Processar cost_centers - SEMPRE usar document.cost_centers (como no processDetailsFaturamentoMensal)
      if (
        !item.document?.cost_centers ||
        !Array.isArray(item.document.cost_centers)
      ) {
        continue;
      }

      const costCenters = item.document.cost_centers;

      // Se há filtro de cost_center_id, filtrar e somar apenas o valor do centro de custo correspondente
      if (cost_center_id !== undefined && cost_center_id !== null) {
        let value = 0;
        for (const costCenter of costCenters) {
          if (costCenter.id === cost_center_id) {
            const costCenterValue = parseFloat(String(costCenter.value || 0));
            if (!isNaN(costCenterValue) && costCenterValue > 0) {
              value += costCenterValue;
            }
          }
        }

        if (value > 0) {
          monthlyTotals[monthIndex].value += value;
        }
      } else {
        // Se não há filtro, somar todos os valores dos cost_centers
        let value = 0;
        for (const costCenter of costCenters) {
          const costCenterValue = parseFloat(String(costCenter.value || 0));
          if (!isNaN(costCenterValue) && costCenterValue > 0) {
            value += costCenterValue;
          }
        }
        if (value > 0) {
          monthlyTotals[monthIndex].value += value;
        }
      }
    }

    // Arredondar valores para 2 casas decimais
    return monthlyTotals.map((month) => ({
      ...month,
      value: Math.round(month.value * 100) / 100,
    }));
  }

  async getDetailsComprasMensal(
    companyId: number,
    mes: number,
    cost_center_ids?: string
  ) {
    try {
      // Validar mês (1-12)
      if (mes < 1 || mes > 12) {
        throw new HttpException(
          {
            message: "Mês deve ser um número entre 1 e 12",
            statusCode: HttpStatus.BAD_REQUEST,
          },
          HttpStatus.BAD_REQUEST
        );
      }

      // Calcular ano vigente
      const now = new Date();
      const year = now.getFullYear();
      const dateStart = new Date(year, 0, 1, 0, 0, 0, 0).toISOString();
      const dateEnd = new Date(year, 11, 31, 23, 59, 59, 999).toISOString();

      // Buscar dados de compras - sem filtro de situations inicial
      const comprasData = await this.purchasesService.findAll(companyId, {
        dateStart,
        dateEnd,
        // Não passar situations aqui - vamos buscar todas e filtrar depois
        page: 1,
        pageSize: 1000,
      });

      // Processar e filtrar por mês
      const details = this.processDetailsComprasMensal(
        comprasData,
        mes,
        cost_center_ids
      );

      return {
        success: true,
        data: details,
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      throw new HttpException(
        {
          message: "Erro inesperado ao consultar detalhes de compras mensal",
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  private processDetailsComprasMensal(
    comprasData: any,
    mes: number,
    cost_center_ids?: string
  ) {
    // Parse cost_center_ids para array se fornecido
    const costCenterIdsArray = cost_center_ids
      ? cost_center_ids.split(",").map((id) => id.trim())
      : null;

    // Processar dados de compras
    let items: any[] = [];

    if (comprasData?.data && Array.isArray(comprasData.data)) {
      items = comprasData.data;
    } else if (Array.isArray(comprasData)) {
      items = comprasData;
    }

    const details: any[] = [];

    for (const item of items) {
      // 1. Filtrar por situation (apenas efetivado, liquidado, emitido)
      const situation = (item.situation || item.status || "")
        .toLowerCase()
        .trim();
      const allowedSituations = [
        "efetivado",
        "efetivada",
        "liquidado",
        "liquidada",
        "emitido",
        "emitida",
        "pago",
        "paga",
        "realizado",
        "realizada",
      ];

      if (situation && !allowedSituations.includes(situation)) {
        continue;
      }

      // 2. Obter data para verificar o mês
      let itemDate: Date | null = null;
      const dateFields = [
        "date",
        "purchase_date",
        "created_at",
        "issue_date",
        "emission_date",
        "generation_date",
        "competence_date",
        "competencia",
        "payment_date",
        "data_emissao",
        "data_competencia",
        "realized_date",
      ];

      for (const field of dateFields) {
        if (item[field]) {
          itemDate = new Date(item[field]);
          if (!isNaN(itemDate.getTime())) {
            break;
          }
        }
      }

      if (!itemDate || isNaN(itemDate.getTime())) {
        continue;
      }

      // Verificar se o mês do item corresponde ao mês solicitado
      // mes vem como 1-12, getMonth() retorna 0-11
      if (itemDate.getMonth() + 1 !== mes) {
        continue;
      }

      // 3. Processar cost_centers e valores
      // Na API de compras, cost_centers está diretamente no item (não em document)
      const costCenters = item.cost_centers || item.document?.cost_centers;

      // Se há filtro de cost_center_ids, só processar itens que têm cost_centers válidos
      if (costCenterIdsArray) {
        // Se não há cost_centers ou está vazio, ignorar o item
        if (
          !costCenters ||
          !Array.isArray(costCenters) ||
          costCenters.length === 0
        ) {
          continue;
        }

        // Filtrar e somar apenas os valores dos centros de custo correspondentes
        let itemValue = 0;
        const costCentersDetails: any[] = [];

        for (const costCenter of costCenters) {
          // Na API de compras, o campo é cost_center_id (não apenas id)
          const costCenterId = String(
            costCenter.cost_center_id || costCenter.id
          );
          if (costCenterIdsArray.includes(costCenterId)) {
            const costCenterValue = parseFloat(String(costCenter.value || 0));
            if (!isNaN(costCenterValue) && costCenterValue > 0) {
              itemValue += costCenterValue;
              costCentersDetails.push({
                id: costCenter.cost_center_id || costCenter.id,
                name: costCenter.name,
                percentage: costCenter.percentage,
                value: costCenterValue,
              });
            }
          }
        }

        // Se após filtrar não encontrou nenhum cost_center correspondente, ignorar o item
        if (itemValue === 0) {
          continue;
        }

        // Adicionar item aos detalhes
        details.push({
          id: item.id,
          code: item.code,
          code_reference: item.code_reference,
          situation: item.situation || item.status,
          date: item.date || item.purchase_date,
          total: item.total,
          value: item.value,
          document: item.document
            ? {
                id: item.document?.id,
                code: item.document?.code,
                generation_date: item.document?.generation_date,
                situation: item.document?.situation,
                category: item.document?.category,
                cost_centers: item.document?.cost_centers,
              }
            : null,
          category: item.category,
          supplier: item.supplier || item.people,
          cost_centers: costCentersDetails,
          item_value: Math.round(itemValue * 100) / 100, // Valor do item após filtrar cost_centers
        });
      } else {
        // Se não há filtro, processar normalmente
        let itemValue = 0;
        const costCentersDetails: any[] = [];

        if (
          costCenters &&
          Array.isArray(costCenters) &&
          costCenters.length > 0
        ) {
          // Se tem cost_centers, somar todos os valores
          for (const costCenter of costCenters) {
            const costCenterValue = parseFloat(String(costCenter.value || 0));
            if (!isNaN(costCenterValue) && costCenterValue > 0) {
              itemValue += costCenterValue;
              costCentersDetails.push({
                id: costCenter.id,
                name: costCenter.name,
                percentage: costCenter.percentage,
                value: costCenterValue,
              });
            }
          }
        } else {
          // Se não tem cost_centers, usar valor total do item
          const valueFields = [
            "total",
            "value",
            "amount",
            "valor",
            "valor_total",
            "valor_realizado",
            "realized_value",
            "paid_value",
            "liquid_value",
            "net_value",
            "total_value",
            "valor_liquido",
            "purchase_value",
          ];

          for (const field of valueFields) {
            if (item[field] !== undefined && item[field] !== null) {
              const parsed = parseFloat(String(item[field]));
              if (!isNaN(parsed) && parsed > 0) {
                itemValue = parsed;
                break;
              }
            }
          }

          // Se houver cost_center_id direto, adicionar aos detalhes
          if (item.cost_center_id || item.cost_center?.id) {
            costCentersDetails.push({
              id: item.cost_center_id || item.cost_center?.id,
              name: item.cost_center?.name,
              value: itemValue,
            });
          }
        }

        // Adicionar apenas itens que têm valor
        if (itemValue > 0) {
          details.push({
            id: item.id,
            code: item.code,
            code_reference: item.code_reference,
            situation: item.situation || item.status,
            date: item.date || item.purchase_date,
            total: item.total,
            value: item.value,
            document: item.document
              ? {
                  id: item.document?.id,
                  code: item.document?.code,
                  generation_date: item.document?.generation_date,
                  situation: item.document?.situation,
                  category: item.document?.category,
                  cost_centers: item.document?.cost_centers,
                }
              : null,
            category: item.category,
            supplier: item.supplier || item.people,
            cost_centers: costCentersDetails,
            item_value: Math.round(itemValue * 100) / 100,
          });
        }
      }
    }

    return details;
  }

  async getResumeComprasMensal(companyId: number, cost_center_ids?: string) {
    try {
      // Calcular ano vigente: 01/01 até 31/12 do ano atual
      const now = new Date();
      const year = now.getFullYear();
      const dateStart = new Date(year, 0, 1, 0, 0, 0, 0).toISOString();
      const dateEnd = new Date(year, 11, 31, 23, 59, 59, 999).toISOString();

      // Buscar dados de compras - sem filtro de situations inicial
      // O filtro será aplicado no processamento
      const comprasData = await this.purchasesService.findAll(companyId, {
        dateStart,
        dateEnd,
        // Não passar situations aqui - vamos buscar todas e filtrar depois
        page: 1,
        pageSize: 1000,
      });

      // Processar e agrupar por mês
      const monthlyData = this.processResumeComprasMensal(
        comprasData,
        cost_center_ids
      );

      return {
        success: true,
        data: monthlyData,
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      throw new HttpException(
        {
          message: "Erro inesperado ao consultar resumo de compras mensal",
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  private processResumeComprasMensal(
    comprasData: any,
    cost_center_ids?: string
  ) {
    // Inicializar array com 12 meses (Janeiro a Dezembro)
    const months = [
      "Jan",
      "Fev",
      "Mar",
      "Abr",
      "Mai",
      "Jun",
      "Jul",
      "Ago",
      "Set",
      "Out",
      "Nov",
      "Dez",
    ];

    const monthlyTotals = months.map((mes, index) => ({
      mes,
      mesNumero: index + 1, // Mês de 1 a 12
      value: 0,
    }));

    // Parse cost_center_ids para array se fornecido
    const costCenterIdsArray = cost_center_ids
      ? cost_center_ids.split(",").map((id) => id.trim())
      : null;

    // Processar dados de compras
    // Tentar diferentes estruturas de resposta
    let items: any[] = [];

    if (comprasData?.data && Array.isArray(comprasData.data)) {
      items = comprasData.data;
    } else if (Array.isArray(comprasData)) {
      items = comprasData;
    }

    for (const item of items) {
      // 1. Filtrar por situation (apenas efetivado, liquidado, emitido)
      const situation = (item.situation || item.status || "")
        .toLowerCase()
        .trim();
      const allowedSituations = [
        "efetivado",
        "efetivada",
        "liquidado",
        "liquidada",
        "emitido",
        "emitida",
        "pago",
        "paga",
        "realizado",
        "realizada",
      ];

      if (situation && !allowedSituations.includes(situation)) {
        continue;
      }

      // 2. Obter data para determinar o mês
      // Tentar vários campos possíveis de data
      let itemDate: Date | null = null;
      const dateFields = [
        "date",
        "purchase_date",
        "created_at",
        "issue_date",
        "emission_date",
        "generation_date",
        "competence_date",
        "competencia",
        "payment_date",
        "data_emissao",
        "data_competencia",
        "realized_date",
      ];

      for (const field of dateFields) {
        if (item[field]) {
          itemDate = new Date(item[field]);
          if (!isNaN(itemDate.getTime())) {
            break;
          }
        }
      }

      if (!itemDate || isNaN(itemDate.getTime())) {
        continue;
      }

      // Obter mês (0-11)
      const monthIndex = itemDate.getMonth();

      // 3. Processar cost_centers e valores
      // Tentar document.cost_centers primeiro, depois item.cost_centers como fallback
      const costCenters = item.document?.cost_centers || item.cost_centers;

      // Se não há cost_centers válidos, ignorar o item
      if (
        !costCenters ||
        !Array.isArray(costCenters) ||
        costCenters.length === 0
      ) {
        continue;
      }

      // Se há filtro de cost_center_ids, filtrar e somar apenas os valores dos centros de custo correspondentes
      if (costCenterIdsArray) {
        let value = 0;
        for (const costCenter of costCenters) {
          // Na API de compras, o campo é cost_center_id (não apenas id)
          const costCenterId = String(
            costCenter.cost_center_id || costCenter.id
          );
          if (costCenterIdsArray.includes(costCenterId)) {
            const costCenterValue = parseFloat(String(costCenter.value || 0));
            if (!isNaN(costCenterValue) && costCenterValue > 0) {
              value += costCenterValue;
            }
          }
        }

        if (value > 0) {
          monthlyTotals[monthIndex].value += value;
        }
      } else {
        // Se não há filtro, somar todos os valores dos cost_centers
        let value = 0;
        for (const costCenter of costCenters) {
          const costCenterValue = parseFloat(String(costCenter.value || 0));
          if (!isNaN(costCenterValue) && costCenterValue > 0) {
            value += costCenterValue;
          }
        }
        if (value > 0) {
          monthlyTotals[monthIndex].value += value;
        }
      }
    }

    // Arredondar valores para 2 casas decimais
    return monthlyTotals.map((month) => ({
      ...month,
      value: Math.round(month.value * 100) / 100,
    }));
  }

  async getFluxoGerencial(companyId: number, cost_center_ids?: string) {
    try {
      // Calcular ano vigente: 01/01 até 31/12 do ano atual
      const now = new Date();
      const year = now.getFullYear();
      const dateStart = new Date(year, 0, 1, 0, 0, 0, 0).toISOString();
      const dateEnd = new Date(year, 11, 31, 23, 59, 59, 999).toISOString();

      // Buscar receitas (faturamento) - sem filtro de status inicial para pegar todos os dados
      // O filtro de status será aplicado no processamento
      const faturamentoParams: GetFaturamentoDto = {
        dateStart,
        dateEnd,
        cost_center_ids,
        // Não passar status aqui - vamos buscar todos e filtrar depois
      };
      const receitasData = await this.getFaturamento(faturamentoParams);

      // Buscar despesas (compras) - sem filtro de situations inicial
      // O filtro será aplicado no processamento
      const despesasData = await this.purchasesService.findAll(companyId, {
        dateStart,
        dateEnd,
        // Não passar situations aqui - vamos buscar todas e filtrar depois
        page: 1,
        pageSize: 1000,
      });

      // Processar e combinar os dados por mês
      const monthlyData = this.processFluxoGerencialData(
        receitasData,
        despesasData,
        cost_center_ids
      );

      return {
        success: true,
        data: monthlyData,
      };
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      throw new HttpException(
        {
          message: "Erro inesperado ao consultar fluxo gerencial",
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  private processFluxoGerencialData(
    receitasData: any,
    despesasData: any,
    cost_center_ids?: string
  ) {
    // Inicializar array com 12 meses (Janeiro a Dezembro)
    const months = [
      "Jan",
      "Fev",
      "Mar",
      "Abr",
      "Mai",
      "Jun",
      "Jul",
      "Ago",
      "Set",
      "Out",
      "Nov",
      "Dez",
    ];

    const monthlyTotals = months.map((mes, index) => ({
      mes,
      mesNumero: index + 1, // Mês de 1 a 12
      receitas: 0,
      despesas: 0,
    }));

    // Parse cost_center_ids para array se fornecido
    const costCenterIdsArray = cost_center_ids
      ? cost_center_ids.split(",").map((id) => id.trim())
      : null;

    // Processar receitas (faturamento)
    // Tentar diferentes estruturas de resposta
    let receitas: any[] = [];

    if (receitasData?.success) {
      // Tentar receitasData.data.data (estrutura mais comum)
      if (Array.isArray(receitasData.data?.data)) {
        receitas = receitasData.data.data;
      }
      // Tentar receitasData.data (se for array direto)
      else if (Array.isArray(receitasData.data)) {
        receitas = receitasData.data;
      }
    }
    // Se não tiver success, tentar outras estruturas
    else if (Array.isArray(receitasData?.data)) {
      receitas = receitasData.data;
    } else if (Array.isArray(receitasData)) {
      receitas = receitasData;
    }

    for (const item of receitas) {
      // Filtrar por status (apenas efetivado, liquidado, emitido)
      // Aceitar variações: efetivado/efetivada, liquidado/liquidada, emitido/emitida
      const status = (item.status || item.situation || "").toLowerCase().trim();
      const allowedStatuses = [
        "efetivado",
        "efetivada",
        "liquidado",
        "liquidada",
        "emitido",
        "emitida",
        "pago",
        "paga", // Pode ser que "pago" também seja válido
        "realizado",
        "realizada",
      ];

      // Verificar se o item deve ser incluído baseado no cost_center_ids
      if (costCenterIdsArray) {
        // Verificar cost_center_id (pode ser direto ou dentro de objeto)
        const itemCostCenterId =
          item.cost_center_id ||
          item.cost_center?.id ||
          item.cost_center_id_1 ||
          item.center_cost_id;

        if (itemCostCenterId) {
          if (!costCenterIdsArray.includes(String(itemCostCenterId))) {
            continue;
          }
        }
        // Se for array de cost_centers, verificar se algum está na lista
        else if (item.cost_centers && Array.isArray(item.cost_centers)) {
          const hasMatchingCostCenter = item.cost_centers.some((cc: any) => {
            const ccId = cc.id || cc.cost_center_id || cc;
            return costCenterIdsArray.includes(String(ccId));
          });
          if (!hasMatchingCostCenter) {
            continue;
          }
        } else {
          // Se não encontrou cost_center_id e o filtro foi fornecido, ignorar
          continue;
        }
      }

      // Obter data - tentar vários campos possíveis
      let itemDate: Date | null = null;
      const dateFields = [
        "emission_date",
        "emissao_date",
        "emissao",
        "date",
        "created_at",
        "generation_date",
        "competence_date",
        "competencia",
        "issue_date",
        "data_emissao",
        "data_competencia",
        "payment_date",
        "realized_date",
      ];

      for (const field of dateFields) {
        if (item[field]) {
          itemDate = new Date(item[field]);
          if (!isNaN(itemDate.getTime())) {
            break;
          }
        }
      }

      if (!itemDate || isNaN(itemDate.getTime())) {
        continue;
      }

      // Verificar se a data está dentro do ano vigente
      const now = new Date();
      const year = now.getFullYear();
      if (itemDate.getFullYear() !== year) {
        continue;
      }

      // Obter mês (0-11)
      const monthIndex = itemDate.getMonth();

      // Obter valor realizado (valor líquido ou total)
      let value = 0;
      const valueFields = [
        "value",
        "total",
        "amount",
        "valor",
        "valor_total",
        "valor_realizado",
        "realized_value",
        "paid_value",
        "liquid_value",
        "net_value",
        "total_value",
        "valor_liquido",
      ];

      for (const field of valueFields) {
        if (item[field] !== undefined && item[field] !== null) {
          const parsed = parseFloat(String(item[field]));
          if (!isNaN(parsed) && parsed > 0) {
            value = parsed;
            break;
          }
        }
      }

      if (value > 0) {
        monthlyTotals[monthIndex].receitas += value;
      }
    }

    // Processar despesas (compras)
    // Tentar diferentes estruturas de resposta
    let despesas: any[] = [];

    if (despesasData?.data && Array.isArray(despesasData.data)) {
      despesas = despesasData.data;
    } else if (Array.isArray(despesasData)) {
      despesas = despesasData;
    }

    for (const item of despesas) {
      // Filtrar por situation (apenas efetivado, liquidado, emitido)
      // Aceitar variações: efetivado/efetivada, liquidado/liquidada, emitido/emitida
      const situation = (item.situation || item.status || "")
        .toLowerCase()
        .trim();
      const allowedSituations = [
        "efetivado",
        "efetivada",
        "liquidado",
        "liquidada",
        "emitido",
        "emitida",
        "pago",
        "paga", // Pode ser que "pago" também seja válido
        "realizado",
        "realizada",
      ];

      // Verificar se o item deve ser incluído baseado no cost_center_ids
      if (costCenterIdsArray) {
        // Verificar cost_center_id (pode ser direto ou dentro de objeto)
        const itemCostCenterId =
          item.cost_center_id ||
          item.cost_center?.id ||
          item.cost_center_id_1 ||
          item.center_cost_id;

        if (itemCostCenterId) {
          if (!costCenterIdsArray.includes(String(itemCostCenterId))) {
            continue;
          }
        }
        // Se for array de cost_centers, verificar se algum está na lista
        else if (item.cost_centers && Array.isArray(item.cost_centers)) {
          const hasMatchingCostCenter = item.cost_centers.some((cc: any) => {
            const ccId = cc.id || cc.cost_center_id || cc;
            return costCenterIdsArray.includes(String(ccId));
          });
          if (!hasMatchingCostCenter) {
            continue;
          }
        } else {
          // Se não encontrou cost_center_id e o filtro foi fornecido, ignorar
          continue;
        }
      }

      // Obter data - tentar vários campos possíveis
      let itemDate: Date | null = null;
      const dateFields = [
        "date",
        "purchase_date",
        "created_at",
        "issue_date",
        "emission_date",
        "generation_date",
        "competence_date",
        "competencia",
        "payment_date",
        "data_emissao",
        "data_competencia",
        "realized_date",
      ];

      for (const field of dateFields) {
        if (item[field]) {
          itemDate = new Date(item[field]);
          if (!isNaN(itemDate.getTime())) {
            break;
          }
        }
      }

      if (!itemDate || isNaN(itemDate.getTime())) {
        continue;
      }

      // Verificar se a data está dentro do ano vigente
      const now = new Date();
      const year = now.getFullYear();
      if (itemDate.getFullYear() !== year) {
        continue;
      }

      // Obter mês (0-11)
      const monthIndex = itemDate.getMonth();

      // Obter valor realizado (valor total da compra)
      let value = 0;
      const valueFields = [
        "total",
        "value",
        "amount",
        "valor",
        "valor_total",
        "valor_realizado",
        "realized_value",
        "paid_value",
        "liquid_value",
        "net_value",
        "total_value",
        "valor_liquido",
        "purchase_value",
      ];

      for (const field of valueFields) {
        if (item[field] !== undefined && item[field] !== null) {
          const parsed = parseFloat(String(item[field]));
          if (!isNaN(parsed) && parsed > 0) {
            value = parsed;
            break;
          }
        }
      }

      if (value > 0) {
        monthlyTotals[monthIndex].despesas += value;
      }
    }

    // Arredondar valores para 2 casas decimais
    return monthlyTotals.map((month) => ({
      ...month,
      receitas: Math.round(month.receitas * 100) / 100,
      despesas: Math.round(month.despesas * 100) / 100,
    }));
  }
}
