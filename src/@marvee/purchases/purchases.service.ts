import {
  Injectable,
  HttpException,
  HttpStatus,
  NotFoundException,
} from "@nestjs/common";
import axios from "axios";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Company } from "../../companies/entities/company.entity";
import { MarveeApiService } from "../utils/marvee-api.service";

@Injectable()
export class PurchasesService {
  constructor(
    private readonly marveeApiService: MarveeApiService,
    @InjectRepository(Company)
    private readonly companiesRepository: Repository<Company>
  ) {}

  async findAll(
    companyId: number,
    filters: {
      search?: string;
      dateStart?: string;
      dateEnd?: string;
      category_id?: number;
      situations?: string | string[];
      payment_methods?: string | string[];
      accounts?: number | number[];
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
      if (filters.search) {
        queryParams.push(`search=${encodeURIComponent(filters.search)}`);
      }

      if (filters.dateStart) {
        queryParams.push(`dateStart=${encodeURIComponent(filters.dateStart)}`);
      }

      if (filters.dateEnd) {
        queryParams.push(`dateEnd=${encodeURIComponent(filters.dateEnd)}`);
      }

      if (filters.category_id !== undefined && filters.category_id !== null) {
        queryParams.push(
          `category_id=${encodeURIComponent(String(filters.category_id))}`
        );
      }

      // Parâmetros de array - situations
      if (filters.situations) {
        const situationsArray = Array.isArray(filters.situations)
          ? filters.situations
          : [filters.situations];
        situationsArray.forEach((situation) => {
          if (situation) {
            queryParams.push(
              `situations[]=${encodeURIComponent(String(situation))}`
            );
          }
        });
      }

      // Parâmetros de array - payment_methods
      if (filters.payment_methods) {
        const paymentMethodsArray = Array.isArray(filters.payment_methods)
          ? filters.payment_methods
          : [filters.payment_methods];
        paymentMethodsArray.forEach((method) => {
          if (method) {
            queryParams.push(
              `payment_methods[]=${encodeURIComponent(String(method))}`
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

      // Paginação com defaults
      const page =
        filters.page !== undefined && filters.page !== null ? filters.page : 1;
      queryParams.push(`page=${encodeURIComponent(String(page))}`);

      const pageSize =
        filters.pageSize !== undefined && filters.pageSize !== null
          ? Math.min(parseInt(String(filters.pageSize)), 1000)
          : 100;
      queryParams.push(`pageSize=${encodeURIComponent(String(pageSize))}`);

      // Construir query string
      const queryString = queryParams.join("&");

      const url = queryString ? `/compras?${queryString}` : "/compras";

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
          "Erro ao consultar compras na Marvee";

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
          message: "Erro inesperado ao consultar compras",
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
      // Buscar todas as compras com o search (code_reference)
      const result = await this.findAll(companyId, {
        search: codeReference,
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
        `Compra com code_reference ${codeReference} não encontrada no período especificado`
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
          message: "Erro inesperado ao buscar compra por code_reference",
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }
}
