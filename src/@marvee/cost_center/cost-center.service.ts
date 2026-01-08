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
export class CostCenterService {
  constructor(
    private readonly marveeApiService: MarveeApiService,
    @InjectRepository(Company)
    private readonly companiesRepository: Repository<Company>
  ) {}

  async findAll(
    companyId: number,
    filters: {
      search?: string;
      sort?: string;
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

      // Parâmetros opcionais
      if (filters.search) {
        queryParams.push(`search=${encodeURIComponent(filters.search)}`);
      }

      if (filters.sort) {
        queryParams.push(`sort=${encodeURIComponent(filters.sort)}`);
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

      const url = queryString
        ? `/centros-de-custo?${queryString}`
        : "/centros-de-custo";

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
          "Erro ao consultar centros de custo na Marvee";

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
          message: "Erro inesperado ao consultar centros de custo",
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  async findOne(companyId: number, costCenterId: string) {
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

      const url = `/centros-de-custo/${encodeURIComponent(costCenterId)}`;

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
          "Erro ao consultar centro de custo na Marvee";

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
          message: "Erro inesperado ao consultar centro de custo",
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }
}

