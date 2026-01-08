import {
  Injectable,
  HttpException,
  HttpStatus,
  NotFoundException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import axios, { AxiosInstance } from "axios";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, In } from "typeorm";
import { CustomersService } from "../customers/customers.service";
import { SalesService } from "../../@marvee/sales/sales.service";
import { AsaasApiService } from "../integration/services/asaas-api.service";
import { ChargeSaleLink } from "./entities/charge-sale-link.entity";

@Injectable()
export class ChargesService {
  constructor(
    private readonly configService: ConfigService,
    private readonly customersService: CustomersService,
    private readonly salesService: SalesService,
    private readonly asaasApiService: AsaasApiService,
    @InjectRepository(ChargeSaleLink)
    private readonly chargeSaleLinkRepository: Repository<ChargeSaleLink>
  ) {}

  /**
   * Ajusta as datas para buscar 1 ano atrás e 1 ano à frente da data de referência
   * @param dateString Data de referência no formato YYYY-MM-DD
   * @returns Objeto com dateStart (1 ano atrás) e dateEnd (1 ano à frente)
   */
  private adjustDatesToYearRange(dateString: string): {
    dateStart: string;
    dateEnd: string;
  } {
    const referenceDate = new Date(dateString);

    // Data inicial: 1 ano atrás da data de referência
    const startDate = new Date(referenceDate);
    startDate.setFullYear(startDate.getFullYear() - 1);
    const dateStart = startDate.toISOString().split("T")[0];

    // Data final: 1 ano à frente da data de referência
    const endDate = new Date(referenceDate);
    endDate.setFullYear(endDate.getFullYear() + 1);
    const dateEnd = endDate.toISOString().split("T")[0];

    return { dateStart, dateEnd };
  }

  async findAll(
    companyId: number,
    filters: Record<string, any>,
    token: string
  ) {
    try {
      // Construir query params, removendo valores undefined/null/vazios
      const queryParams: Record<string, string> = {};

      // Extrair período dos filtros para buscar vendas
      let dateStart: string | undefined;
      let dateEnd: string | undefined;

      Object.entries(filters).forEach(([key, value]) => {
        if (value === undefined || value === null || value === "") {
          return;
        }

        // Processar objetos aninhados (ex: dateCreated: { ge: "...", le: "..." })
        if (
          typeof value === "object" &&
          !Array.isArray(value) &&
          value !== null
        ) {
          Object.entries(value).forEach(([nestedKey, nestedValue]) => {
            if (
              nestedValue !== undefined &&
              nestedValue !== null &&
              nestedValue !== ""
            ) {
              // Criar chave com colchetes: dateCreated[ge], dateCreated[le]
              const nestedKeyWithBrackets = `${key}[${nestedKey}]`;
              queryParams[nestedKeyWithBrackets] = String(nestedValue);

              // Extrair período para buscar vendas
              if (key === "dateCreated") {
                if (nestedKey === "ge") {
                  dateStart = String(nestedValue);
                } else if (nestedKey === "le") {
                  dateEnd = String(nestedValue);
                }
              }
            }
          });
        } else {
          // Valor simples
          queryParams[key] = String(value);

          // Verificar se é dateCreated[ge] ou dateCreated[le] direto
          if (key === "dateCreated[ge]") {
            dateStart = String(value);
          } else if (key === "dateCreated[le]") {
            dateEnd = String(value);
          }
        }
      });

      // Validar limit máximo
      if (queryParams.limit && parseInt(queryParams.limit) > 100) {
        queryParams.limit = "100";
      }

      // Construir query string manualmente para preservar colchetes nos parâmetros
      const queryString = Object.entries(queryParams)
        .map(([key, value]) => {
          // Para parâmetros com colchetes, não codificar o nome do parâmetro
          if (key.includes("[") && key.includes("]")) {
            return `${key}=${encodeURIComponent(value)}`;
          }
          return `${encodeURIComponent(key)}=${encodeURIComponent(value)}`;
        })
        .join("&");

      const url = queryString ? `/payments?${queryString}` : "/payments";

      const asaasApi = this.asaasApiService.createApiInstance(token);
      const response = await asaasApi.get(url);

      const chargesData = response.data;

      // Se houver dados de cobranças, enriquecer com informações do cliente
      if (chargesData?.data && Array.isArray(chargesData.data)) {
        // Coletar IDs únicos de clientes
        const customerIds = new Set<string>();
        chargesData.data.forEach((charge: any) => {
          if (charge.customer && typeof charge.customer === "string") {
            customerIds.add(charge.customer);
          }
        });

        // Buscar todos os clientes em paralelo
        const customerPromises = Array.from(customerIds).map(
          async (customerId) => {
            try {
              const customer = await this.customersService.findOne(
                customerId,
                token
              );
              return { customerId, customer };
            } catch (error) {
              // Se falhar ao buscar o cliente, retorna null para não quebrar a resposta
              return { customerId, customer: null };
            }
          }
        );

        const customersMap = new Map<string, any>();
        const customerResults = await Promise.all(customerPromises);
        customerResults.forEach(({ customerId, customer }) => {
          if (customer) {
            customersMap.set(customerId, customer);
          }
        });

        // Coletar IDs das charges para buscar links em lote
        const chargeIds = chargesData.data
          .map((charge: any) => charge.id)
          .filter(Boolean);

        // PRIMEIRA VERIFICAÇÃO: Buscar todos os links existentes em uma única query
        const existingLinks =
          chargeIds.length > 0
            ? await this.chargeSaleLinkRepository.find({
                where: { charge_id: In(chargeIds) },
              })
            : [];

        const linksMap = new Map<string, ChargeSaleLink>();
        existingLinks.forEach((link) => {
          linksMap.set(link.charge_id, link);
        });

        // Separar charges com e sem link, e processar apenas as sem link
        const newLinksToSave: ChargeSaleLink[] = [];
        const chargesToProcess: Array<{
          charge: any;
          adjustedDateStart: string;
          adjustedDateEnd: string;
        }> = [];

        // Preparar charges sem link para processamento
        if (dateStart && dateEnd) {
          // Usar dateStart como referência e buscar 1 ano atrás e 1 ano à frente
          const adjustedDates = this.adjustDatesToYearRange(dateStart);
          const adjustedDateStart = adjustedDates.dateStart;
          const adjustedDateEnd = adjustedDates.dateEnd;

          chargesData.data.forEach((charge: any) => {
            if (
              charge.invoiceNumber &&
              !linksMap.has(charge.id) // Apenas as que não têm link
            ) {
              chargesToProcess.push({
                charge,
                adjustedDateStart,
                adjustedDateEnd,
              });
            }
          });
        }

        const processPromises = chargesToProcess.map(
          async ({ charge, adjustedDateStart, adjustedDateEnd }) => {
            try {
              // Primeiro tenta com período
              let sale = null;
              try {
                sale = await this.salesService.findOneByCodeReference(
                  companyId,
                  charge.invoiceNumber,
                  adjustedDateStart,
                  adjustedDateEnd
                );
              } catch (error) {
                // Se não encontrar com período, tenta buscar sem período usando findAll
                try {
                  const result = await this.salesService.findAll(companyId, {
                    code_reference: charge.invoiceNumber,
                  });

                  if (
                    result?.data &&
                    Array.isArray(result.data) &&
                    result.data.length > 0
                  ) {
                    sale = result.data[0];
                  }
                } catch (fallbackError) {
                  throw error; // Lança o erro original
                }
              }

              if (sale && sale.id) {
                // Criar o link no banco
                return {
                  success: true,
                  charge_id: charge.id,
                  marvee_sale_id: String(sale.id),
                };
              }

              return {
                success: false,
                charge_id: charge.id,
                error: "Venda sem ID válido",
              };
            } catch (error) {
              // Se não encontrar ou der erro, retorna info do erro
              const errorMessage =
                error instanceof Error ? error.message : String(error);
              return {
                success: false,
                charge_id: charge.id,
                error: errorMessage,
              };
            }
          }
        );

        // Aguardar todos os processamentos terminarem
        const processResults = await Promise.allSettled(processPromises);

        // Coletar apenas os links válidos
        processResults.forEach((result) => {
          if (result.status === "fulfilled") {
            const value = result.value as any;
            if (
              value &&
              value.success &&
              value.charge_id &&
              value.marvee_sale_id
            ) {
              const newLink = this.chargeSaleLinkRepository.create({
                charge_id: value.charge_id,
                marvee_sale_id: value.marvee_sale_id,
              });
              newLinksToSave.push(newLink);
            }
          }
        });

        // Salvar todos os novos links em lote
        if (newLinksToSave.length > 0) {
          await this.chargeSaleLinkRepository.save(newLinksToSave);
          // Atualizar o mapa com os novos links salvos
          newLinksToSave.forEach((link) => {
            linksMap.set(link.charge_id, link);
          });
        }

        // SEGUNDA VERIFICAÇÃO FINAL: Buscar novamente os links (incluindo os recém-criados)
        // Isso garante que temos o estado final correto
        const finalLinks =
          chargeIds.length > 0
            ? await this.chargeSaleLinkRepository.find({
                where: { charge_id: In(chargeIds) },
              })
            : [];

        const finalLinksMap = new Map<string, ChargeSaleLink>();
        finalLinks.forEach((link) => {
          finalLinksMap.set(link.charge_id, link);
        });

        // Enriquecer cada cobrança com os dados do cliente e vendas
        chargesData.data = chargesData.data.map((charge: any) => {
          // Adicionar dados do cliente
          let enrichedCharge = { ...charge };
          if (charge.customer && customersMap.has(charge.customer)) {
            const customerData = customersMap.get(charge.customer);
            enrichedCharge = {
              ...enrichedCharge,
              customerData: {
                id: customerData.id,
                name: customerData.name,
                email: customerData.email,
                cpfCnpj: customerData.cpfCnpj,
                phone: customerData.phone,
                mobilePhone: customerData.mobilePhone,
              },
            };
          }

          // Processar venda correspondente se houver invoiceNumber e período
          if (charge.invoiceNumber && dateStart && dateEnd) {
            const finalLink = finalLinksMap.get(charge.id);

            if (finalLink) {
              // Link existe no banco (seja antigo ou recém-criado)
              enrichedCharge.marveeSale = {
                id: finalLink.marvee_sale_id,
              };
              enrichedCharge.marveeSaleLinked = true;
            } else {
              // Não tem link - não buscar novamente, apenas informar
              enrichedCharge.marveeSale = null;
              enrichedCharge.marveeSaleWarning =
                "Venda não encontrada na Marvee. Por favor, verifique manualmente.";
            }
          } else {
            // Sem invoiceNumber ou período, não buscar venda
            enrichedCharge.marveeSale = null;
            if (!charge.invoiceNumber) {
              enrichedCharge.marveeSaleWarning = "Charge sem invoiceNumber";
            } else if (!dateStart || !dateEnd) {
              enrichedCharge.marveeSaleWarning =
                "Período não informado para buscar venda";
            }
          }

          return enrichedCharge;
        });
      }

      return chargesData;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status
          ? Number(error.response.status)
          : HttpStatus.INTERNAL_SERVER_ERROR;
        const message =
          error.response?.data?.message ||
          error.message ||
          "Erro ao consultar cobranças no Asaas";

        throw new HttpException(
          {
            message,
            statusCode: status,
            error: error.response?.data || error.message,
          },
          status
        );
      }

      throw new HttpException(
        {
          message: "Erro inesperado ao consultar cobranças",
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  async findOne(chargeId: string, token: string) {
    try {
      const asaasApi = this.asaasApiService.createApiInstance(token);
      const response = await asaasApi.get(`/payments/${chargeId}`);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status
          ? Number(error.response.status)
          : HttpStatus.INTERNAL_SERVER_ERROR;
        throw new HttpException(error.response?.data || error.message, status);
      }
      throw new HttpException(
        {
          message: "Erro inesperado ao buscar cobrança",
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  async postSaleMarvee(chargeId: string, token: string) {
    try {
      // Buscar os dados da charge usando o método findOne existente
      const chargeData = await this.findOne(chargeId, token);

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

      // Preparar o payload conforme especificado
      const payload = {
        event: "PAYMENT_CREATED",
        payment: chargeData,
      };

      // Fazer a requisição POST para o webhook
      const response = await axios.post(
        `${webhookUrl}/webhook-franquia-tsa-rl-growth`,
        payload,
        {
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
        }
      );

      return {
        success: true,
        message: "Webhook enviado com sucesso",
        data: response.data,
      };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status
          ? Number(error.response.status)
          : HttpStatus.INTERNAL_SERVER_ERROR;
        const message =
          error.response?.data?.message ||
          error.message ||
          "Erro ao enviar webhook para n8n";

        throw new HttpException(
          {
            message,
            statusCode: status,
            error: error.response?.data || error.message,
          },
          status
        );
      }

      // Se for um HttpException (como do findOne), re-lançar
      if (error instanceof HttpException) {
        throw error;
      }

      throw new HttpException(
        {
          message: "Erro inesperado ao enviar webhook",
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }
}
