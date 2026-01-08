import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { GerencialPlan } from "./entities/gerencial-plan.entity";
import { GerencialPlanResult } from "./entities/gerencial-plan-result.entity";
import { CreateGerencialPlanDto } from "./dto/create-gerencial-plan.dto";
import { UpdateGerencialPlanDto } from "./dto/update-gerencial-plan.dto";
import { CreateGerencialPlanResultDto } from "./dto/create-gerencial-plan-result.dto";
import {
  AccountCategory,
  AccountCategoryLevel,
} from "../account_categories/entities/account-category.entity";
import { Company } from "../companies/entities/company.entity";
import { GerencialPlanLineType } from "./entities/gerencial-plan.entity";

@Injectable()
export class GerencialPlanService {
  constructor(
    @InjectRepository(GerencialPlan)
    private readonly gerencialPlanRepository: Repository<GerencialPlan>,
    @InjectRepository(GerencialPlanResult)
    private readonly gerencialPlanResultRepository: Repository<GerencialPlanResult>,
    @InjectRepository(AccountCategory)
    private readonly accountCategoriesRepository: Repository<AccountCategory>,
    @InjectRepository(Company)
    private readonly companiesRepository: Repository<Company>
  ) {}

  /**
   * Busca recursivamente todas as categorias filhas de uma categoria
   */
  private async getCategoryChildren(
    companyId: number,
    categoryId: number
  ): Promise<AccountCategory[]> {
    const children = await this.accountCategoriesRepository.find({
      where: {
        account_category_father_id: categoryId,
        company_id: companyId,
        status: true,
      },
      order: { structure: "ASC" },
    });

    // Buscar recursivamente os filhos de cada filho
    const allChildren: AccountCategory[] = [];
    for (const child of children) {
      allChildren.push(child);
      const grandchildren = await this.getCategoryChildren(companyId, child.id);
      allChildren.push(...grandchildren);
    }

    return allChildren;
  }

  /**
   * Formata uma categoria para o formato de resposta
   */
  private formatCategory(category: AccountCategory): any {
    const description =
      category.structure && category.description
        ? `${category.structure} - ${category.description}`
        : category.description || category.structure || "";

    return {
      id: category.id,
      description: description,
      level: category.level,
      structure: category.structure,
      name: category.description || category.structure || "",
    };
  }

  async findAll(companyId: number): Promise<any[]> {
    try {
      const plans = await this.gerencialPlanRepository.find({
        where: { company_id: companyId },
        relations: ["accountCategory", "results", "results.accountCategory"],
        order: { sequence: "ASC" },
      });

      const result: any[] = [];

      for (const plan of plans) {
        // Se for tipo 'category', criar uma linha para cada categoria (principal + filhos)
        if (
          plan.type === GerencialPlanLineType.CATEGORY &&
          plan.accountCategory
        ) {
          // Formatar categoria principal com description no formato "estrutura - description"
          const mainCategoryFormatted = this.formatCategory(
            plan.accountCategory
          );

          // Adicionar linha para a categoria principal (primeiro nível)
          result.push({
            id: plan.id,
            sequence: plan.sequence,
            type: plan.type,
            description: mainCategoryFormatted.description, // Usar description formatada da categoria
            account_category_id: plan.account_category_id,
            ...mainCategoryFormatted,
            results: [],
          });

          // Buscar e adicionar uma linha para cada categoria filha (segundo e terceiro nível)
          const children = await this.getCategoryChildren(
            companyId,
            plan.accountCategory.id
          );
          for (const child of children) {
            const childFormatted = this.formatCategory(child);
            result.push({
              id: plan.id, // Mesmo ID do plano gerencial
              sequence: plan.sequence, // Mesma sequência do plano gerencial
              type: plan.type,
              description: childFormatted.description, // Usar description formatada da categoria filha
              account_category_id: child.id, // ID da categoria filha
              ...childFormatted,
              results: [],
            });
          }
        } else {
          // Se for tipo 'result', adicionar normalmente
          result.push({
            id: plan.id,
            sequence: plan.sequence,
            type: plan.type,
            description: plan.description,
            account_category_id: plan.account_category_id,
            results:
              plan.results?.map((result) => ({
                id: result.id,
                account_category_id: result.account_category_id,
                account_category: result.accountCategory
                  ? this.formatCategory(result.accountCategory)
                  : null,
              })) || [],
          });
        }
      }

      return result;
    } catch (error) {
      throw new BadRequestException(
        `Erro ao listar plano gerencial: ${error.message}`
      );
    }
  }

  async findOne(companyId: number, id: number): Promise<GerencialPlan> {
    try {
      const plan = await this.gerencialPlanRepository.findOne({
        where: { id, company_id: companyId },
        relations: ["accountCategory", "results", "results.accountCategory"],
      });

      if (!plan) {
        throw new NotFoundException(
          `Linha do plano gerencial com ID ${id} não encontrada para a empresa ${companyId}`
        );
      }

      return plan;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao buscar linha do plano gerencial: ${error.message}`
      );
    }
  }

  async create(
    companyId: number,
    createDto: CreateGerencialPlanDto
  ): Promise<GerencialPlan> {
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

      let accountCategory: AccountCategory | null = null;

      // Validar account_category_id se type = 'category'
      if (createDto.type === GerencialPlanLineType.CATEGORY) {
        if (!createDto.account_category_id) {
          throw new BadRequestException(
            "O campo account_category_id é obrigatório quando type é 'category'"
          );
        }

        accountCategory = await this.accountCategoriesRepository.findOne({
          where: {
            id: createDto.account_category_id,
            company_id: companyId,
          },
        });

        if (!accountCategory) {
          throw new NotFoundException(
            `Categoria de conta com ID ${createDto.account_category_id} não encontrada para a empresa ${companyId}`
          );
        }
      } else {
        // Se type = 'result', account_category_id deve ser null e description é obrigatório
        createDto.account_category_id = null;

        if (!createDto.description) {
          throw new BadRequestException(
            "O campo description é obrigatório quando type é 'result'"
          );
        }
      }

      // Verificar se já existe linha com a mesma sequence na empresa
      const existingSequence = await this.gerencialPlanRepository.findOne({
        where: {
          company_id: companyId,
          sequence: createDto.sequence,
        },
      });

      if (existingSequence) {
        throw new ConflictException(
          `Já existe uma linha com sequence ${createDto.sequence} para esta empresa`
        );
      }

      // Preparar dados para criação
      const planData: Partial<GerencialPlan> = {
        ...createDto,
        company_id: companyId,
        description: createDto.description || null,
      };

      // Se type = 'category' e não tem description, usar da categoria
      if (
        createDto.type === GerencialPlanLineType.CATEGORY &&
        !createDto.description &&
        accountCategory
      ) {
        planData.description =
          accountCategory.description || accountCategory.structure || null;
      }

      const plan = this.gerencialPlanRepository.create(planData);
      return (await this.gerencialPlanRepository.save(plan)) as GerencialPlan;
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException ||
        error instanceof ConflictException
      ) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao criar linha do plano gerencial: ${error.message}`
      );
    }
  }

  async update(
    companyId: number,
    id: number,
    updateDto: UpdateGerencialPlanDto
  ): Promise<GerencialPlan> {
    try {
      const existingPlan = await this.findOne(companyId, id);

      // Se está atualizando type, validar account_category_id
      if (updateDto.type !== undefined) {
        if (updateDto.type === GerencialPlanLineType.CATEGORY) {
          // Se mudando para 'category', precisa de account_category_id
          const categoryIdToUse =
            updateDto.account_category_id ?? existingPlan.account_category_id;

          if (!categoryIdToUse) {
            throw new BadRequestException(
              "O campo account_category_id é obrigatório quando type é 'category'"
            );
          }

          const accountCategory =
            await this.accountCategoriesRepository.findOne({
              where: {
                id: categoryIdToUse,
                company_id: companyId,
              },
            });

          if (!accountCategory) {
            throw new NotFoundException(
              `Categoria de conta com ID ${categoryIdToUse} não encontrada para a empresa ${companyId}`
            );
          }

          // Se não forneceu description, usar a description da categoria
          if (
            updateDto.description === undefined &&
            !existingPlan.description
          ) {
            updateDto.description =
              accountCategory.description || accountCategory.structure || null;
          }
        } else {
          // Se mudando para 'result', remover account_category_id e validar description
          updateDto.account_category_id = null;

          if (
            updateDto.description === undefined &&
            !existingPlan.description
          ) {
            throw new BadRequestException(
              "O campo description é obrigatório quando type é 'result'"
            );
          }
        }
      } else {
        // Se não está mudando type, mas está atualizando account_category_id para category
        if (
          existingPlan.type === GerencialPlanLineType.CATEGORY &&
          updateDto.account_category_id !== undefined
        ) {
          const accountCategory =
            await this.accountCategoriesRepository.findOne({
              where: {
                id: updateDto.account_category_id,
                company_id: companyId,
              },
            });

          if (!accountCategory) {
            throw new NotFoundException(
              `Categoria de conta com ID ${updateDto.account_category_id} não encontrada para a empresa ${companyId}`
            );
          }

          // Se não forneceu description, usar a description da categoria
          if (
            updateDto.description === undefined &&
            !existingPlan.description
          ) {
            updateDto.description =
              accountCategory.description || accountCategory.structure || null;
          }
        }
      }

      // Se está atualizando sequence, verificar duplicata
      if (updateDto.sequence !== undefined) {
        const duplicateSequence = await this.gerencialPlanRepository.findOne({
          where: {
            company_id: companyId,
            sequence: updateDto.sequence,
          },
        });

        if (duplicateSequence && duplicateSequence.id !== id) {
          throw new ConflictException(
            `Já existe uma linha com sequence ${updateDto.sequence} para esta empresa`
          );
        }
      }

      await this.gerencialPlanRepository.update(id, updateDto);

      return await this.findOne(companyId, id);
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException ||
        error instanceof ConflictException
      ) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao atualizar linha do plano gerencial: ${error.message}`
      );
    }
  }

  async remove(companyId: number, id: number): Promise<void> {
    try {
      const plan = await this.findOne(companyId, id);
      await this.gerencialPlanRepository.remove(plan);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao excluir linha do plano gerencial: ${error.message}`
      );
    }
  }

  // Métodos para gerenciar resultados (categorias que compõem um resultado)

  async addResult(
    companyId: number,
    gerencialPlanId: number,
    createDto: CreateGerencialPlanResultDto
  ): Promise<GerencialPlanResult> {
    try {
      // Validar se a linha do plano existe e é do tipo 'result'
      const plan = await this.findOne(companyId, gerencialPlanId);

      if (plan.type !== GerencialPlanLineType.RESULT) {
        throw new BadRequestException(
          "Só é possível adicionar resultados a linhas do tipo 'result'"
        );
      }

      // Validar se a categoria existe e pertence à empresa
      const accountCategory = await this.accountCategoriesRepository.findOne({
        where: {
          id: createDto.account_category_id,
          company_id: companyId,
        },
      });

      if (!accountCategory) {
        throw new NotFoundException(
          `Categoria de conta com ID ${createDto.account_category_id} não encontrada para a empresa ${companyId}`
        );
      }

      // Verificar se já existe essa associação
      const existing = await this.gerencialPlanResultRepository.findOne({
        where: {
          gerencial_plan_id: gerencialPlanId,
          account_category_id: createDto.account_category_id,
        },
      });

      if (existing) {
        throw new ConflictException(
          "Esta categoria já está associada a este resultado"
        );
      }

      const result = this.gerencialPlanResultRepository.create({
        gerencial_plan_id: gerencialPlanId,
        account_category_id: createDto.account_category_id,
      });

      return await this.gerencialPlanResultRepository.save(result);
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException ||
        error instanceof ConflictException
      ) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao adicionar categoria ao resultado: ${error.message}`
      );
    }
  }

  async removeResult(
    companyId: number,
    gerencialPlanId: number,
    resultId: number
  ): Promise<void> {
    try {
      // Validar se a linha do plano existe
      await this.findOne(companyId, gerencialPlanId);

      const result = await this.gerencialPlanResultRepository.findOne({
        where: {
          id: resultId,
          gerencial_plan_id: gerencialPlanId,
        },
      });

      if (!result) {
        throw new NotFoundException(
          `Resultado com ID ${resultId} não encontrado para a linha do plano ${gerencialPlanId}`
        );
      }

      await this.gerencialPlanResultRepository.remove(result);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao remover categoria do resultado: ${error.message}`
      );
    }
  }

  async reorderLines(
    companyId: number,
    lineIds: number[]
  ): Promise<GerencialPlan[]> {
    try {
      // Validar se todas as linhas pertencem à empresa
      const lines = await this.gerencialPlanRepository.find({
        where: { company_id: companyId },
      });

      const lineIdsSet = new Set(lineIds);
      const linesSet = new Set(lines.map((l) => l.id));

      // Verificar se todos os IDs fornecidos existem
      for (const id of lineIds) {
        if (!linesSet.has(id)) {
          throw new NotFoundException(
            `Linha com ID ${id} não encontrada para a empresa ${companyId}`
          );
        }
      }

      // Verificar se todos os IDs da empresa foram fornecidos
      if (lineIds.length !== lines.length) {
        throw new BadRequestException(
          "É necessário fornecer todos os IDs das linhas para reordenar"
        );
      }

      // Atualizar sequences
      const updates = lineIds.map((id, index) => ({
        id,
        sequence: index + 1,
      }));

      await Promise.all(
        updates.map((update) =>
          this.gerencialPlanRepository.update(update.id, {
            sequence: update.sequence,
          })
        )
      );

      return await this.findAll(companyId);
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao reordenar linhas: ${error.message}`
      );
    }
  }
}
