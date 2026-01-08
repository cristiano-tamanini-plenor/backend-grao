import {
  Injectable,
  HttpException,
  HttpStatus,
  NotFoundException,
  Inject,
  forwardRef,
} from "@nestjs/common";
import axios from "axios";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Company } from "../../companies/entities/company.entity";
import { MarveeApiService } from "../utils/marvee-api.service";
import { AccountCategoriesService } from "../../account_categories/account-categories.service";
import { AccountCategoryMarvee } from "../../account_category_marvee/entities/account-category-marvee.entity";

@Injectable()
export class CategoriesService {
  constructor(
    private readonly marveeApiService: MarveeApiService,
    @InjectRepository(Company)
    private readonly companiesRepository: Repository<Company>,
    @InjectRepository(AccountCategoryMarvee)
    private readonly accountCategoryMarveeRepository: Repository<AccountCategoryMarvee>,
    @Inject(forwardRef(() => AccountCategoriesService))
    private readonly accountCategoriesService: AccountCategoriesService
  ) {}

  async findAll(companyId: number) {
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

      const url = "/categorias";

      const response = await marveeApi.get(url);

      // Extrair array de categorias da resposta
      let marveeCategories: any[] = [];
      if (Array.isArray(response.data)) {
        marveeCategories = response.data;
      } else if (response.data?.data && Array.isArray(response.data.data)) {
        marveeCategories = response.data.data;
      } else if (
        response.data?.categories &&
        Array.isArray(response.data.categories)
      ) {
        marveeCategories = response.data.categories;
      } else {
        marveeCategories = [];
      }

      // Buscar todas as associações para esta empresa da tabela account_category_marvee
      const allLinks = await this.accountCategoryMarveeRepository
        .createQueryBuilder("link")
        .innerJoin("link.accountCategory", "accountCategory")
        .where("accountCategory.company_id = :companyId", { companyId })
        .getMany();

      // Criar mapa de link por marvee_category_id (uma categoria Marvee só pode ter uma associação)
      const linkByMarveeId = new Map<number, AccountCategoryMarvee>();
      allLinks.forEach((link) => {
        linkByMarveeId.set(link.marvee_category_id, link);
      });

      // Fazer join com categoria interna associada
      const categoriesWithInternal = await Promise.all(
        marveeCategories.map(async (marveeCategory) => {
          const categoryData: any = {
            ...marveeCategory,
            account_category: null,
          };

          // Buscar a categoria interna associada a esta categoria da Marvee
          if (marveeCategory.id) {
            try {
              const link = linkByMarveeId.get(marveeCategory.id);

              if (link) {
                // Buscar informações da categoria interna
                const internalCategory =
                  await this.accountCategoriesService.findOne(
                    companyId,
                    link.account_category_id
                  );

                if (internalCategory) {
                  categoryData.account_category = {
                    id: internalCategory.id,
                    structure: internalCategory.structure,
                    description: internalCategory.description,
                    status: internalCategory.status,
                    level: internalCategory.level,
                    link_id: link.id, // ID da associação
                  };
                }
              }
            } catch (error) {
              // Se houver erro ao buscar categoria interna, continuar sem ela
              // Não quebrar a listagem por causa disso
              console.warn(
                `Erro ao buscar categoria interna para Marvee ID ${marveeCategory.id}:`,
                error.message
              );
            }
          }

          return categoryData;
        })
      );

      return categoriesWithInternal;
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
          "Erro ao consultar categorias na Marvee";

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
          message: "Erro inesperado ao consultar categorias",
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        },
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }
}
