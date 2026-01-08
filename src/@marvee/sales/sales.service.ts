import {
  Injectable,
  HttpException,
  HttpStatus,
  NotFoundException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import axios from "axios";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Company } from "../../companies/entities/company.entity";
import { MarveeApiService } from "../utils/marvee-api.service";

@Injectable()
export class SalesService {
  constructor(
    private readonly configService: ConfigService,
    private readonly marveeApiService: MarveeApiService,
    @InjectRepository(Company)
    private readonly companiesRepository: Repository<Company>
  ) {}

  async findAll(
    companyId: number,
    filters: {
      peopleId?: string;
      search?: string;
      code?: string;
      contract_number?: string;
      situation?: string | string[];
      accounts?: number | number[] | string | string[];
      service?: number | number[] | string | string[];
      payment_method_type?: string | string[];
      nf_emission_type?: "manual" | "automatic";
      nf_emission_trigger?:
        | "DIA_FIXO"
        | "DIAS_DE_ANTECEDENCIA"
        | "APOS_EMISSAO_NFSE";
      category?: number | string;
      value_currency?: string;
      code_reference?: string;
      purchase_order?: string;
      service_order?: string;
      emission_date_start?: string;
      emission_date_end?: string;
      dateStart?: string;
      dateEnd?: string;
      cost_center?: string;
      page?: number;
      pageSize?: number;
    }
  ) {
    try {
      // Buscar a company para obter as credenciais
      const company = await this.companiesRepository.findOne({
        where: { id: companyId },
        select: ["id", "client_id", "client_secret"],
      });

      if (!company) {
        throw new NotFoundException(
          `Empresa com ID ${companyId} não encontrada`
        );
      }

      // Criar instância do axios com as credenciais da company
      const marveeApi = this.marveeApiService.createMarveeApi(
        company.client_id,
        company.client_secret
      );

      // Construir query params
      const queryParams: string[] = [];

      // Parâmetros simples
      if (filters.peopleId) {
        queryParams.push(`peopleId=${encodeURIComponent(filters.peopleId)}`);
      }

      if (filters.search) {
        queryParams.push(`search=${encodeURIComponent(filters.search)}`);
      }

      if (filters.code) {
        queryParams.push(`code=${encodeURIComponent(filters.code)}`);
      }

      if (filters.contract_number) {
        queryParams.push(
          `contract_number=${encodeURIComponent(filters.contract_number)}`
        );
      }

      if (filters.category !== undefined && filters.category !== null) {
        queryParams.push(
          `category=${encodeURIComponent(String(filters.category))}`
        );
      }

      if (filters.value_currency) {
        queryParams.push(
          `value_currency=${encodeURIComponent(filters.value_currency)}`
        );
      }

      if (filters.code_reference) {
        queryParams.push(
          `code_reference=${encodeURIComponent(filters.code_reference)}`
        );
      }

      if (filters.purchase_order) {
        queryParams.push(
          `purchase_order=${encodeURIComponent(filters.purchase_order)}`
        );
      }

      if (filters.service_order) {
        queryParams.push(
          `service_order=${encodeURIComponent(filters.service_order)}`
        );
      }

      if (filters.nf_emission_type) {
        queryParams.push(
          `nf_emission_type=${encodeURIComponent(filters.nf_emission_type)}`
        );
      }

      if (filters.nf_emission_trigger) {
        queryParams.push(
          `nf_emission_trigger=${encodeURIComponent(filters.nf_emission_trigger)}`
        );
      }

      if (filters.emission_date_start) {
        queryParams.push(
          `emission_date_start=${encodeURIComponent(filters.emission_date_start)}`
        );
      }

      if (filters.emission_date_end) {
        queryParams.push(
          `emission_date_end=${encodeURIComponent(filters.emission_date_end)}`
        );
      }

      if (filters.dateStart) {
        queryParams.push(`dateStart=${encodeURIComponent(filters.dateStart)}`);
      }

      if (filters.dateEnd) {
        queryParams.push(`dateEnd=${encodeURIComponent(filters.dateEnd)}`);
      }

      if (filters.cost_center) {
        queryParams.push(
          `cost_center=${encodeURIComponent(filters.cost_center)}`
        );
      }

      // Parâmetros de array - situation
      if (filters.situation) {
        const situationArray = Array.isArray(filters.situation)
          ? filters.situation
          : [filters.situation];
        situationArray.forEach((situation) => {
          if (situation) {
            queryParams.push(
              `situation[]=${encodeURIComponent(String(situation))}`
            );
          }
        });
      }

      // Parâmetros de array - accounts
      if (filters.accounts) {
        const accountsArray = Array.isArray(filters.accounts)
          ? filters.accounts
          : [filters.accounts];
        accountsArray.forEach((account) => {
          if (account !== undefined && account !== null) {
            queryParams.push(
              `accounts[]=${encodeURIComponent(String(account))}`
            );
          }
        });
      }

      // Parâmetros de array - service
      if (filters.service) {
        const serviceArray = Array.isArray(filters.service)
          ? filters.service
          : [filters.service];
        serviceArray.forEach((service) => {
          if (service !== undefined && service !== null) {
            queryParams.push(
              `service[]=${encodeURIComponent(String(service))}`
            );
          }
        });
      }

      // Parâmetros de array - payment_method_type
      if (filters.payment_method_type) {
        const paymentMethodTypeArray = Array.isArray(
          filters.payment_method_type
        )
          ? filters.payment_method_type
          : [filters.payment_method_type];
        paymentMethodTypeArray.forEach((method) => {
          if (method) {
            queryParams.push(
              `payment_method_type[]=${encodeURIComponent(String(method))}`
            );
          }
        });
      }

      // Paginação
      if (filters.page !== undefined && filters.page !== null) {
        queryParams.push(`page=${encodeURIComponent(String(filters.page))}`);
      }

      if (filters.pageSize !== undefined && filters.pageSize !== null) {
        // Validar pageSize máximo (1000 conforme especificado)
        const pageSize = Math.min(parseInt(String(filters.pageSize)), 1000);
        queryParams.push(`pageSize=${encodeURIComponent(String(pageSize))}`);
      }

      // Construir query string
      const queryString = queryParams.join("&");

      const url = queryString ? `/vendas?${queryString}` : "/vendas";

      const response = await marveeApi.get(url);

      return response.data;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }

      if (axios.isAxiosError(error)) {
        const status = error.response?.status
          ? Number(error.response.status)
          : HttpStatus.INTERNAL_SERVER_ERROR;
        const message =
          error.response?.data?.message ||
          error.message ||
          "Erro ao consultar vendas na Marvee";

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
          message: "Erro inesperado ao consultar vendas",
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  async findOneByCodeReference(
    companyId: number,
    codeReference: string,
    dateStart: string,
    dateEnd: string
  ) {
    try {
      // Buscar todas as vendas com o code_reference
      const result = await this.findAll(companyId, {
        code_reference: codeReference,
        dateStart,
        dateEnd,
      });

      // Verificar se há dados e retornar o primeiro item
      if (
        result?.data &&
        Array.isArray(result.data) &&
        result.data.length > 0
      ) {
        return result.data[0];
      }

      throw new NotFoundException(
        `Venda com code_reference ${codeReference} não encontrada no período especificado`
      );
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof HttpException
      ) {
        throw error;
      }

      throw new HttpException(
        {
          message: "Erro inesperado ao buscar venda por code_reference",
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  async updateVenda(
    companyId: number,
    updateVendaDto: { marvee_sale_id: string; charge_id: string }
  ) {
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

      // Preparar o payload com as duas propriedades
      const payload = {
        marvee_sale_id: updateVendaDto.marvee_sale_id,
        charge_id: updateVendaDto.charge_id,
      };

      // Fazer a requisição POST para o webhook do n8n
      const response = await axios.post(`${webhookUrl}/update-venda`, payload, {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          token: "Pjrep9vtM99Qqcy",
        },
      });

      return {
        success: true,
        message: "Venda atualizada com sucesso",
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
          "Erro ao atualizar venda no n8n";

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
          message: "Erro inesperado ao atualizar venda",
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }
}
