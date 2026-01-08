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
export class ExtractService {
  constructor(
    private readonly marveeApiService: MarveeApiService,
    @InjectRepository(Company)
    private readonly companiesRepository: Repository<Company>
  ) {}

  async findAll(
    companyId: number,
    filters: {
      dateStart: string;
      dateEnd: string;
      accounts?: string;
      categories?: string;
      cost_centers?: string;
      status?: string;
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
      const queryParams: Record<string, string> = {};

      // Parâmetros obrigatórios
      queryParams.dateStart = String(filters.dateStart);
      queryParams.dateEnd = String(filters.dateEnd);

      // Parâmetros opcionais
      if (filters.accounts) {
        queryParams.accounts = String(filters.accounts);
      }

      if (filters.categories) {
        queryParams.categories = String(filters.categories);
      }

      if (filters.cost_centers) {
        queryParams.cost_centers = String(filters.cost_centers);
      }

      if (filters.status) {
        queryParams.status = String(filters.status);
      }

      if (filters.page !== undefined && filters.page !== null) {
        queryParams.page = String(filters.page);
      }

      if (filters.pageSize !== undefined && filters.pageSize !== null) {
        // Validar pageSize máximo (1000 conforme especificado)
        const pageSize = Math.min(parseInt(String(filters.pageSize)), 1000);
        queryParams.pageSize = String(pageSize);
      }

      // Construir query string
      const queryString = Object.entries(queryParams)
        .map(
          ([key, value]) =>
            `${encodeURIComponent(key)}=${encodeURIComponent(value)}`
        )
        .join("&");

      const url = `/extrato?${queryString}`;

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
          "Erro ao consultar extrato na Marvee";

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
          message: "Erro inesperado ao consultar extrato",
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }
}
