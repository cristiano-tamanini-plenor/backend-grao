import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  Inject,
  forwardRef,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { AccountCategory } from "./entities/account-category.entity";
import { CreateAccountCategoryDto } from "./dto/create-account-category.dto";
import { UpdateAccountCategoryDto } from "./dto/update-account-category.dto";
import { Company } from "../companies/entities/company.entity";
import { CategoriesService } from "../@marvee/categories/categories.service";
import { AccountCategoryMarvee } from "../account_category_marvee/entities/account-category-marvee.entity";

@Injectable()
export class AccountCategoriesService {
  constructor(
    @InjectRepository(AccountCategory)
    private readonly accountCategoriesRepository: Repository<AccountCategory>,
    @InjectRepository(Company)
    private readonly companiesRepository: Repository<Company>,
    @InjectRepository(AccountCategoryMarvee)
    private readonly accountCategoryMarveeRepository: Repository<AccountCategoryMarvee>,
    @Inject(forwardRef(() => CategoriesService))
    private readonly marveeCategoriesService: CategoriesService
  ) {}

  async create(
    companyId: number,
    createAccountCategoryDto: CreateAccountCategoryDto
  ): Promise<AccountCategory> {
    try {
      // Validar se a empresa existe
      const company = await this.companiesRepository.findOne({
        where: { id: companyId },
      });

      if (!company) {
        throw new NotFoundException(
          `Empresa com ID ${companyId} não encontrada`
        );
      }

      // Validar account_category_father_id se fornecido
      if (
        createAccountCategoryDto.account_category_father_id !== null &&
        createAccountCategoryDto.account_category_father_id !== undefined
      ) {
        const fatherCategory = await this.accountCategoriesRepository.findOne({
          where: { id: createAccountCategoryDto.account_category_father_id },
        });

        if (!fatherCategory) {
          throw new NotFoundException(
            `Categoria pai com ID ${createAccountCategoryDto.account_category_father_id} não encontrada`
          );
        }

        // Verificar se a categoria pai pertence à mesma empresa
        if (fatherCategory.company_id !== companyId) {
          throw new BadRequestException(
            "A categoria pai deve pertencer à mesma empresa"
          );
        }

        // Verificar referência circular
        await this.validateNoCircularReference(
          createAccountCategoryDto.account_category_father_id,
          null
        );
      }

      const categoryData = {
        ...createAccountCategoryDto,
        company_id: companyId,
        status: createAccountCategoryDto.status ?? true,
        account_category_father_id:
          createAccountCategoryDto.account_category_father_id ?? null,
      };

      const category = this.accountCategoriesRepository.create(categoryData);
      return await this.accountCategoriesRepository.save(category);
    } catch (error) {
      if (
        error instanceof ConflictException ||
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao criar categoria de conta: ${error.message}`
      );
    }
  }

  async findAll(companyId: number): Promise<any[]> {
    try {
      // Buscar categorias locais com relacionamentos
      const localCategories = await this.accountCategoriesRepository.find({
        where: { company_id: companyId },
        relations: ["company", "father", "children", "marveeCategories"],
        order: { structure: "ASC" },
      });

      // Buscar todas as associações com categorias da Marvee para esta empresa
      const marveeLinks = await this.accountCategoryMarveeRepository
        .createQueryBuilder("link")
        .innerJoin("link.accountCategory", "accountCategory")
        .where("accountCategory.company_id = :companyId", { companyId })
        .getMany();

      // Extrair IDs únicos das categorias da Marvee
      const marveeCategoryIds = [
        ...new Set(marveeLinks.map((link) => link.marvee_category_id)),
      ];

      // Buscar categorias da Marvee
      let marveeCategories: any[] = [];
      try {
        const marveeResponse =
          await this.marveeCategoriesService.findAll(companyId);
        // Se a resposta for um array, usar diretamente, senão tentar extrair do objeto
        if (Array.isArray(marveeResponse)) {
          marveeCategories = marveeResponse;
        } else {
          const response = marveeResponse as any;
          marveeCategories = response?.data || response?.categories || [];
        }
      } catch (error) {
        // Se houver erro ao buscar da Marvee, continuar sem os dados da Marvee
        // Não lançar erro para não quebrar a listagem
        console.warn(
          `Erro ao buscar categorias da Marvee para empresa ${companyId}:`,
          error.message
        );
      }

      // Criar mapa de categorias da Marvee por ID para lookup rápido
      const marveeCategoriesMap = new Map<number, any>();
      marveeCategories.forEach((cat) => {
        if (cat.id) {
          marveeCategoriesMap.set(cat.id, cat);
        }
      });

      // Fazer o join e adicionar category_marvee (array de categorias associadas)
      const categoriesWithMarvee = localCategories.map((category) => {
        // Buscar todas as associações desta categoria
        const categoryLinks = marveeLinks.filter(
          (link) => link.account_category_id === category.id
        );

        // Criar array de categorias da Marvee associadas
        const categoryMarveeArray = categoryLinks
          .map((link) => {
            const marveeCategory = marveeCategoriesMap.get(
              link.marvee_category_id
            );
            if (marveeCategory) {
              return {
                id: marveeCategory.id,
                name: marveeCategory.name || marveeCategory.nome || null,
                description:
                  marveeCategory.description ||
                  marveeCategory.descricao ||
                  null,
                category:
                  marveeCategory.category || marveeCategory.categoria || null,
                link_id: link.id, // ID da associação
              };
            }
            return null;
          })
          .filter((item) => item !== null);

        // Criar objeto com todas as propriedades da categoria + category_marvee
        const categoryData: any = {
          ...category,
          category_marvee:
            categoryMarveeArray.length > 0 ? categoryMarveeArray : null,
        };

        return categoryData;
      });

      return categoriesWithMarvee;
    } catch (error) {
      throw new BadRequestException(
        `Erro ao listar categorias de conta: ${error.message}`
      );
    }
  }

  async findOne(companyId: number, id: number): Promise<AccountCategory> {
    try {
      const category = await this.accountCategoriesRepository.findOne({
        where: { id, company_id: companyId },
        relations: ["company", "father", "children"],
      });

      if (!category) {
        throw new NotFoundException(
          `Categoria de conta com ID ${id} não encontrada para a empresa ${companyId}`
        );
      }

      return category;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao buscar categoria de conta: ${error.message}`
      );
    }
  }

  async findOneByMarveeId(
    companyId: number,
    marveeId: number
  ): Promise<AccountCategory | null> {
    try {
      // Buscar categoria que tem associação com o ID da Marvee
      const link = await this.accountCategoryMarveeRepository
        .createQueryBuilder("link")
        .innerJoin("link.accountCategory", "accountCategory")
        .where("link.marvee_category_id = :marveeId", { marveeId })
        .andWhere("accountCategory.company_id = :companyId", { companyId })
        .getOne();

      if (!link) {
        return null;
      }

      const category = await this.accountCategoriesRepository.findOne({
        where: { id: link.account_category_id, company_id: companyId },
        relations: ["company", "father", "children", "marveeCategories"],
      });

      return category || null;
    } catch (error) {
      throw new BadRequestException(
        `Erro ao buscar categoria por ID da Marvee: ${error.message}`
      );
    }
  }

  async update(
    companyId: number,
    id: number,
    updateAccountCategoryDto: UpdateAccountCategoryDto
  ): Promise<AccountCategory> {
    try {
      const existingCategory = await this.accountCategoriesRepository.findOne({
        where: { id, company_id: companyId },
      });

      if (!existingCategory) {
        throw new NotFoundException(
          `Categoria de conta com ID ${id} não encontrada para a empresa ${companyId}`
        );
      }

      // Validar account_category_father_id se está sendo alterado
      if (updateAccountCategoryDto.account_category_father_id !== undefined) {
        const newFatherId =
          updateAccountCategoryDto.account_category_father_id ?? null;

        // Se está tentando definir um pai, validar
        if (newFatherId !== null) {
          // Não pode ser pai de si mesmo
          if (newFatherId === id) {
            throw new BadRequestException(
              "Uma categoria não pode ser pai de si mesma"
            );
          }

          const fatherCategory = await this.accountCategoriesRepository.findOne(
            {
              where: { id: newFatherId, company_id: companyId },
            }
          );

          if (!fatherCategory) {
            throw new NotFoundException(
              `Categoria pai com ID ${newFatherId} não encontrada para a empresa ${companyId}`
            );
          }

          // Verificar referência circular
          await this.validateNoCircularReference(newFatherId, id);
        }
      }

      // Atualizar a categoria (company_id não pode ser alterado, vem da rota)
      await this.accountCategoriesRepository.update(
        id,
        updateAccountCategoryDto
      );

      // Retornar a categoria atualizada
      const updatedCategory = await this.accountCategoriesRepository.findOne({
        where: { id, company_id: companyId },
        relations: ["company", "father", "children"],
      });

      return updatedCategory;
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ConflictException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao atualizar categoria de conta: ${error.message}`
      );
    }
  }

  async remove(companyId: number, id: number): Promise<void> {
    try {
      const category = await this.accountCategoriesRepository.findOne({
        where: { id, company_id: companyId },
      });

      if (!category) {
        throw new NotFoundException(
          `Categoria de conta com ID ${id} não encontrada para a empresa ${companyId}`
        );
      }

      // Verificar se tem filhos
      const children = await this.accountCategoriesRepository.find({
        where: { account_category_father_id: id, company_id: companyId },
      });

      if (children.length > 0) {
        throw new ConflictException(
          `Não é possível excluir a categoria. Ela possui ${children.length} categoria(s) filha(s)`
        );
      }

      await this.accountCategoriesRepository.remove(category);
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ConflictException
      ) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao excluir categoria de conta: ${error.message}`
      );
    }
  }

  /**
   * Exporta todas as categorias de uma empresa para JSON
   * Nota: Não inclui dados de associações com categorias Marvee (account_category_marvee)
   */
  async exportCategories(companyId: number): Promise<any> {
    try {
      const categories = await this.accountCategoriesRepository.find({
        where: { company_id: companyId },
        relations: ["father"], // Apenas relação com categoria pai, sem marveeCategories
        order: { structure: "ASC" },
      });

      // Remover campos que não devem ser exportados
      const exportData = categories.map((category) => ({
        structure: category.structure,
        description: category.description,
        status: category.status,
        level: category.level,
        // Usar structure do pai para manter hierarquia na importação
        father_structure: category.father?.structure || null,
      }));

      return {
        version: "1.0",
        exported_at: new Date().toISOString(),
        company_id: companyId,
        categories: exportData,
      };
    } catch (error) {
      throw new BadRequestException(
        `Erro ao exportar categorias: ${error.message}`
      );
    }
  }

  /**
   * Importa categorias de um JSON para uma empresa
   * Nota: Não importa dados de associações com categorias Marvee (account_category_marvee)
   * As associações devem ser criadas separadamente através do módulo account_category_marvee
   */
  async importCategories(
    companyId: number,
    importData: {
      categories: Array<{
        structure: string | null;
        description: string | null;
        status: boolean;
        level: string;
        father_structure: string | null;
      }>;
    }
  ): Promise<{ imported: number; errors: string[] }> {
    try {
      // Validar se a empresa existe
      const company = await this.companiesRepository.findOne({
        where: { id: companyId },
      });

      if (!company) {
        throw new NotFoundException(
          `Empresa com ID ${companyId} não encontrada`
        );
      }

      // Verificar se a empresa já possui categorias cadastradas
      const existingCategoriesCount =
        await this.accountCategoriesRepository.count({
          where: { company_id: companyId },
        });

      if (existingCategoriesCount > 0) {
        throw new ConflictException(
          `Não é possível importar categorias. A empresa já possui ${existingCategoriesCount} categoria(s) cadastrada(s). Remova todas as categorias existentes antes de importar.`
        );
      }

      const errors: string[] = [];
      let imported = 0;

      // Mapa para armazenar structure -> novo ID criado
      const structureToIdMap = new Map<string, number>();

      // Ordenar categorias: primeiro as raiz (sem pai), depois as filhas
      const sortedCategories = [...importData.categories].sort((a, b) => {
        // Se uma tem pai e outra não, a sem pai vem primeiro
        if (!a.father_structure && b.father_structure) return -1;
        if (a.father_structure && !b.father_structure) return 1;
        // Se ambas têm ou não têm pai, ordenar por structure
        return (a.structure || "").localeCompare(b.structure || "");
      });

      // Processar categorias em ordem (raiz primeiro, depois filhas)
      for (const categoryData of sortedCategories) {
        try {
          // Verificar se já existe categoria com a mesma structure
          if (categoryData.structure) {
            const existing = await this.accountCategoriesRepository.findOne({
              where: {
                company_id: companyId,
                structure: categoryData.structure,
              },
            });

            if (existing) {
              errors.push(
                `Categoria com structure "${categoryData.structure}" já existe. Pulando...`
              );
              continue;
            }
          }

          // Determinar o ID do pai baseado na structure do pai
          let fatherId: number | null = null;
          if (categoryData.father_structure) {
            fatherId =
              structureToIdMap.get(categoryData.father_structure) || null;

            if (!fatherId) {
              // Tentar buscar pai existente no banco
              const existingFather =
                await this.accountCategoriesRepository.findOne({
                  where: {
                    company_id: companyId,
                    structure: categoryData.father_structure,
                  },
                });

              if (existingFather) {
                fatherId = existingFather.id;
                structureToIdMap.set(categoryData.father_structure, fatherId);
              } else {
                errors.push(
                  `Categoria pai com structure "${categoryData.father_structure}" não encontrada para "${categoryData.structure}". Criando como raiz.`
                );
                fatherId = null;
              }
            }
          }

          // Criar categoria
          const category = this.accountCategoriesRepository.create({
            company_id: companyId,
            structure: categoryData.structure,
            description: categoryData.description,
            status: categoryData.status,
            level: categoryData.level as any,
            account_category_father_id: fatherId,
          });

          const savedCategory =
            await this.accountCategoriesRepository.save(category);

          // Armazenar mapeamento structure -> ID
          if (savedCategory.structure) {
            structureToIdMap.set(savedCategory.structure, savedCategory.id);
          }

          imported++;
        } catch (error) {
          errors.push(
            `Erro ao importar categoria "${categoryData.structure}": ${error.message}`
          );
        }
      }

      return { imported, errors };
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ConflictException
      ) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao importar categorias: ${error.message}`
      );
    }
  }

  /**
   * Valida que não há referência circular na hierarquia de categorias
   */
  private async validateNoCircularReference(
    fatherId: number,
    excludeId: number | null
  ): Promise<void> {
    const visited = new Set<number>();
    let currentId: number | null = fatherId;

    while (currentId !== null) {
      if (visited.has(currentId)) {
        throw new BadRequestException(
          "Referência circular detectada na hierarquia de categorias"
        );
      }

      if (currentId === excludeId) {
        throw new BadRequestException(
          "Uma categoria não pode ser pai de si mesma ou de seus ancestrais"
        );
      }

      visited.add(currentId);

      const parent = await this.accountCategoriesRepository.findOne({
        where: { id: currentId },
        select: ["id", "account_category_father_id"],
      });

      currentId = parent?.account_category_father_id ?? null;
    }
  }
}
