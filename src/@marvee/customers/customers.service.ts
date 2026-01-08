import {
  Injectable,
  HttpException,
  HttpStatus,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";
import axios from "axios";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Company } from "../../companies/entities/company.entity";
import { MarveeApiService } from "../utils/marvee-api.service";
import { Customers } from "../../customers/entities/customer.entity";

@Injectable()
export class CustomersService {
  constructor(
    private readonly marveeApiService: MarveeApiService,
    @InjectRepository(Company)
    private readonly companiesRepository: Repository<Company>,
    @InjectRepository(Customers)
    private readonly customersRepository: Repository<Customers>
  ) {}

  async findAll(
    companyId: number,
    filters: {
      search?: string;
      sort?: string;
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

      // Construir query string
      const queryString = queryParams.join("&");

      const url = queryString ? `/clientes?${queryString}` : "/clientes";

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
          "Erro ao consultar clientes na Marvee";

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
          message: "Erro inesperado ao consultar clientes",
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  async findOne(companyId: number, customerId: string) {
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

      const url = `/clientes/${encodeURIComponent(customerId)}`;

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
          "Erro ao consultar cliente na Marvee";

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
          message: "Erro inesperado ao consultar cliente",
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  async findActiveByAnalyst(
    companyId: number,
    analystId: number,
    filters?: {
      search?: string;
      sort?: string;
      page?: number;
      pageSize?: number;
    }
  ) {
    try {
      // Validar se analystId foi fornecido
      if (!analystId) {
        throw new BadRequestException("analystId é obrigatório");
      }

      // Criar query builder para buscar clientes locais ativos
      const queryBuilder = this.customersRepository
        .createQueryBuilder("customer")
        .select("customer.id", "id")
        .addSelect("customer.name", "name")
        .addSelect("customer.fantasy_name", "fantasy_name")
        .addSelect("customer.avatar", "avatar")
        .addSelect("customer.fee", "fee")
        .where("customer.analyst_id = :analystId", { analystId })
        .andWhere("customer.status = :status", { status: true });

      // Aplicar filtro de busca se fornecido
      if (filters?.search) {
        queryBuilder.andWhere(
          "(customer.name ILIKE :search OR customer.fantasy_name ILIKE :search)",
          { search: `%${filters.search}%` }
        );
      }

      // Aplicar ordenação se fornecida
      if (filters?.sort) {
        const sortDirection = filters.sort.startsWith("-") ? "DESC" : "ASC";
        const sortField = filters.sort.replace(/^-/, "");
        const allowedSortFields = ["name", "fantasy_name", "id"];
        if (allowedSortFields.includes(sortField)) {
          queryBuilder.orderBy(`customer.${sortField}`, sortDirection);
        }
      } else {
        // Ordenação padrão
        queryBuilder.orderBy("customer.name", "ASC");
      }

      // Aplicar paginação se fornecida
      if (filters?.pageSize) {
        const pageSize = Math.min(parseInt(String(filters.pageSize)), 1000);
        queryBuilder.limit(pageSize);

        if (filters?.page) {
          const page = parseInt(String(filters.page));
          queryBuilder.offset((page - 1) * pageSize);
        }
      }

      // Executar query
      const customers = await queryBuilder.getRawMany();

      // Mapear resultado para incluir cnpjcpf (null por enquanto, pois não existe na entidade)
      const mappedCustomers = customers.map((customer) => ({
        id: customer.id,
        cnpjcpf: null, // Campo não existe na entidade ainda
        name: customer.name,
        fantasy_name: customer.fantasy_name,
        avatar: customer.avatar,
        fee: customer.fee ? parseFloat(customer.fee) : null,
      }));

      return mappedCustomers;
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }

      throw new HttpException(
        {
          message: "Erro inesperado ao consultar clientes ativos",
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }
}
