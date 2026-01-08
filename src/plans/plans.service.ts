import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Plan } from './entities/plan.entity';
import { PlanModule } from './entities/plan-module.entity';
import { PlanGroup } from './entities/plan-group.entity';
import { PlanItem } from './entities/plan-item.entity';
import { Register } from '../registers/entities/register.entity';
import { Company } from '../companies/entities/company.entity';
import { Module as ModuleEntity } from '../modules/entities/module.entity';
import { UserType } from '../users/entities/user.entity';
import { IconType } from '../icons/entities/icon.entity';
import { CreatePlanDto } from './dto/create-plan.dto';
import { UpdatePlanDto } from './dto/update-plan.dto';
import { AddModuleToPlanDto } from './dto/add-module-to-plan.dto';
import { CreatePlanGroupDto } from './dto/create-plan-group.dto';
import { AddItemToPlanModuleDto } from './dto/add-item-to-plan-module.dto';

@Injectable()
export class PlansService {
  constructor(
    @InjectRepository(Plan)
    private readonly plansRepository: Repository<Plan>,
    @InjectRepository(PlanModule)
    private readonly planModulesRepository: Repository<PlanModule>,
    @InjectRepository(PlanGroup)
    private readonly planGroupsRepository: Repository<PlanGroup>,
    @InjectRepository(PlanItem)
    private readonly planItemsRepository: Repository<PlanItem>,
    @InjectRepository(Register)
    private readonly registersRepository: Repository<Register>,
    @InjectRepository(Company)
    private readonly companiesRepository: Repository<Company>,
    @InjectRepository(ModuleEntity)
    private readonly modulesRepository: Repository<ModuleEntity>,
  ) {}

  // ========== PLAN CRUD ==========

  async create(createPlanDto: CreatePlanDto): Promise<Plan> {
    try {
      const planData = {
        ...createPlanDto,
        active: createPlanDto.active ?? true,
      };

      const plan = this.plansRepository.create(planData);
      return await this.plansRepository.save(plan);
    } catch (error) {
      throw new BadRequestException(`Erro ao criar plano: ${error.message}`);
    }
  }

  async findAll(): Promise<Plan[]> {
    try {
      return await this.plansRepository.find({
        order: { createdAt: 'DESC' },
      });
    } catch (error) {
      throw new BadRequestException(
        `Erro ao listar planos: ${error.message}`,
      );
    }
  }

  async findOne(id: number): Promise<Plan> {
    try {
      const plan = await this.plansRepository.findOne({
        where: { id },
      });

      if (!plan) {
        throw new NotFoundException(`Plano com ID ${id} não encontrado`);
      }

      return plan;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao buscar plano: ${error.message}`,
      );
    }
  }

  async update(id: number, updatePlanDto: UpdatePlanDto): Promise<Plan> {
    try {
      const existingPlan = await this.plansRepository.findOne({
        where: { id },
      });

      if (!existingPlan) {
        throw new NotFoundException(`Plano com ID ${id} não encontrado`);
      }

      await this.plansRepository.update(id, updatePlanDto);

      const updatedPlan = await this.plansRepository.findOne({
        where: { id },
      });

      return updatedPlan;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao atualizar plano: ${error.message}`,
      );
    }
  }

  async remove(id: number): Promise<void> {
    try {
      const plan = await this.plansRepository.findOne({
        where: { id },
      });

      if (!plan) {
        throw new NotFoundException(`Plano com ID ${id} não encontrado`);
      }

      // Cascade delete vai remover planModules, planGroups e planItems automaticamente
      await this.plansRepository.remove(plan);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao excluir plano: ${error.message}`,
      );
    }
  }

  // ========== PLAN MODULES ==========

  async findPlanModules(planId: number): Promise<PlanModule[]> {
    try {
      // Verificar se o plano existe
      await this.findOne(planId);

      return await this.planModulesRepository.find({
        where: { planId },
        order: { orderIndex: 'ASC' },
        // Note: Module relationship would need to be added if Module entity exists
        // For now, moduleId is just a number reference
      });
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao listar módulos do plano: ${error.message}`,
      );
    }
  }

  async addModuleToPlan(
    planId: number,
    addModuleDto: AddModuleToPlanDto,
  ): Promise<PlanModule> {
    try {
      // Verificar se o plano existe
      await this.findOne(planId);

      // Verificar se o módulo já está no plano
      const existingPlanModule = await this.planModulesRepository.findOne({
        where: {
          planId,
          moduleId: addModuleDto.moduleId,
        },
      });

      if (existingPlanModule) {
        throw new ConflictException(
          `O módulo ${addModuleDto.moduleId} já está adicionado a este plano`,
        );
      }

      // Calcular orderIndex se não fornecido
      let orderIndex = addModuleDto.orderIndex;
      if (orderIndex === undefined) {
        const maxOrder = await this.planModulesRepository
          .createQueryBuilder('pm')
          .where('pm.planId = :planId', { planId })
          .select('MAX(pm.orderIndex)', 'max')
          .getRawOne();

        orderIndex = (maxOrder?.max ?? -1) + 1;
      }

      const planModuleData = {
        planId,
        moduleId: addModuleDto.moduleId,
        orderIndex,
        active: addModuleDto.active ?? true,
      };

      const planModule = this.planModulesRepository.create(planModuleData);
      return await this.planModulesRepository.save(planModule);
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ConflictException
      ) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao adicionar módulo ao plano: ${error.message}`,
      );
    }
  }

  async removeModuleFromPlan(planId: number, id: number): Promise<void> {
    try {
      // Verificar se o plano existe
      await this.findOne(planId);

      const planModule = await this.planModulesRepository.findOne({
        where: { id, planId },
      });

      if (!planModule) {
        throw new NotFoundException(
          `Módulo com ID ${id} não encontrado neste plano`,
        );
      }

      // Cascade delete vai remover planGroups e planItems automaticamente
      await this.planModulesRepository.remove(planModule);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao remover módulo do plano: ${error.message}`,
      );
    }
  }

  // ========== PLAN GROUPS ==========

  async findPlanGroups(planModuleId: number): Promise<PlanGroup[]> {
    try {
      // Verificar se o planModule existe
      const planModule = await this.planModulesRepository.findOne({
        where: { id: planModuleId },
      });

      if (!planModule) {
        throw new NotFoundException(
          `Plano módulo com ID ${planModuleId} não encontrado`,
        );
      }

      return await this.planGroupsRepository.find({
        where: { planModuleId },
        order: { orderIndex: 'ASC' },
      });
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao listar grupos: ${error.message}`,
      );
    }
  }

  async createPlanGroup(
    planModuleId: number,
    createGroupDto: CreatePlanGroupDto,
  ): Promise<PlanGroup> {
    try {
      // Verificar se o planModule existe
      const planModule = await this.planModulesRepository.findOne({
        where: { id: planModuleId },
      });

      if (!planModule) {
        throw new NotFoundException(
          `Plano módulo com ID ${planModuleId} não encontrado`,
        );
      }

      // Calcular orderIndex se não fornecido
      let orderIndex = createGroupDto.orderIndex;
      if (orderIndex === undefined) {
        const maxOrder = await this.planGroupsRepository
          .createQueryBuilder('pg')
          .where('pg.planModuleId = :planModuleId', { planModuleId })
          .select('MAX(pg.orderIndex)', 'max')
          .getRawOne();

        orderIndex = (maxOrder?.max ?? -1) + 1;
      }

      const groupData = {
        planModuleId,
        ...createGroupDto,
        orderIndex,
        active: createGroupDto.active ?? true,
      };

      const group = this.planGroupsRepository.create(groupData);
      return await this.planGroupsRepository.save(group);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao criar grupo: ${error.message}`,
      );
    }
  }

  async removePlanGroup(planModuleId: number, id: number): Promise<void> {
    try {
      // Verificar se o planModule existe
      const planModule = await this.planModulesRepository.findOne({
        where: { id: planModuleId },
      });

      if (!planModule) {
        throw new NotFoundException(
          `Plano módulo com ID ${planModuleId} não encontrado`,
        );
      }

      const group = await this.planGroupsRepository.findOne({
        where: { id, planModuleId },
      });

      if (!group) {
        throw new NotFoundException(
          `Grupo com ID ${id} não encontrado neste módulo`,
        );
      }

      // Cascade delete vai remover planItems associados automaticamente
      await this.planGroupsRepository.remove(group);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao remover grupo: ${error.message}`,
      );
    }
  }

  // ========== PLAN ITEMS ==========

  async findPlanItems(planModuleId: number): Promise<PlanItem[]> {
    try {
      // Verificar se o planModule existe
      const planModule = await this.planModulesRepository.findOne({
        where: { id: planModuleId },
      });

      if (!planModule) {
        throw new NotFoundException(
          `Plano módulo com ID ${planModuleId} não encontrado`,
        );
      }

      return await this.planItemsRepository.find({
        where: { planModuleId },
        relations: ['cadastro'],
        order: { orderIndex: 'ASC' },
      });
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao listar itens: ${error.message}`,
      );
    }
  }

  async addItemToPlanModule(
    planModuleId: number,
    addItemDto: AddItemToPlanModuleDto,
  ): Promise<PlanItem> {
    try {
      // Verificar se o planModule existe
      const planModule = await this.planModulesRepository.findOne({
        where: { id: planModuleId },
      });

      if (!planModule) {
        throw new NotFoundException(
          `Plano módulo com ID ${planModuleId} não encontrado`,
        );
      }

      // Verificar se o cadastro existe
      const cadastro = await this.registersRepository.findOne({
        where: { id: addItemDto.cadastroId },
      });

      if (!cadastro) {
        throw new NotFoundException(
          `Cadastro com ID ${addItemDto.cadastroId} não encontrado`,
        );
      }

      // Se groupId foi fornecido, verificar se existe e pertence ao módulo
      if (addItemDto.groupId !== null && addItemDto.groupId !== undefined) {
        const group = await this.planGroupsRepository.findOne({
          where: {
            id: addItemDto.groupId,
            planModuleId,
          },
        });

        if (!group) {
          throw new NotFoundException(
            `Grupo com ID ${addItemDto.groupId} não encontrado neste módulo`,
          );
        }
      }

      // Validar rota duplicada no mesmo módulo (se o cadastro tiver rota)
      if (cadastro.route) {
        const normalizedRoute = cadastro.route.trim().replace(/\/$/, '');

        const existingItem = await this.planItemsRepository
          .createQueryBuilder('pi')
          .innerJoin('pi.cadastro', 'c')
          .where('pi.planModuleId = :planModuleId', { planModuleId })
          .andWhere('c.route = :route', { route: normalizedRoute })
          .getOne();

        if (existingItem) {
          throw new ConflictException(
            `Já existe um cadastro com a rota "${normalizedRoute}" neste módulo`,
          );
        }
      }

      // Calcular orderIndex se não fornecido
      let orderIndex = addItemDto.orderIndex;
      if (orderIndex === undefined) {
        const maxOrder = await this.planItemsRepository
          .createQueryBuilder('pi')
          .where('pi.planModuleId = :planModuleId', { planModuleId })
          .select('MAX(pi.orderIndex)', 'max')
          .getRawOne();

        orderIndex = (maxOrder?.max ?? -1) + 1;
      }

      const itemData = {
        planModuleId,
        groupId: addItemDto.groupId ?? null,
        cadastroId: addItemDto.cadastroId,
        orderIndex,
        active: addItemDto.active ?? true,
      };

      const item = this.planItemsRepository.create(itemData);
      return await this.planItemsRepository.save(item);
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ConflictException
      ) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao adicionar item ao módulo: ${error.message}`,
      );
    }
  }

  async removePlanItem(planModuleId: number, id: number): Promise<void> {
    try {
      // Verificar se o planModule existe
      const planModule = await this.planModulesRepository.findOne({
        where: { id: planModuleId },
      });

      if (!planModule) {
        throw new NotFoundException(
          `Plano módulo com ID ${planModuleId} não encontrado`,
        );
      }

      const item = await this.planItemsRepository.findOne({
        where: { id, planModuleId },
      });

      if (!item) {
        throw new NotFoundException(
          `Item com ID ${id} não encontrado neste módulo`,
        );
      }

      await this.planItemsRepository.remove(item);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao remover item: ${error.message}`,
      );
    }
  }

  // ========== SIDEBAR ==========

  /**
   * Converte UserType para AllowedRole
   */
  private mapUserTypeToAllowedRole(userType: UserType): string {
    const mapping = {
      [UserType.OWNER]: 'OWNER',
      [UserType.ADMIN]: 'MEMBER',
      [UserType.DEVELOPER]: 'DEVELOPER',
      [UserType.GUEST]: 'GUEST',
    };
    return mapping[userType] || 'GUEST';
  }

  /**
   * Verifica se o usuário tem acesso ao módulo baseado no role
   */
  private hasAccessToModule(
    allowedRoles: string[],
    userType: UserType,
  ): boolean {
    // OWNER e DEVELOPER sempre têm acesso
    if (userType === UserType.OWNER || userType === UserType.DEVELOPER) {
      return true;
    }

    const userRole = this.mapUserTypeToAllowedRole(userType);
    return allowedRoles.includes(userRole);
  }

  /**
   * Formata o ícone para o formato esperado pelo frontend
   * Retorna objeto {name, variant, url?, url_dark?} se houver iconEntity, senão retorna string legado ou null
   * Se o tipo for PNG, inclui as URLs dos arquivos (light e dark)
   */
  private formatIcon(iconEntity: any, fallbackIcon: string | null): any {
    if (iconEntity && iconEntity.active) {
      const iconFormat: any = {
        name: iconEntity.name,
        variant: iconEntity.variant,
      };

      // Se for ícone PNG, incluir as URLs (light e dark)
      if (iconEntity.type === IconType.Png) {
        if (iconEntity.url) {
          iconFormat.url = iconEntity.url;
        }
        if (iconEntity.url_dark) {
          iconFormat.url_dark = iconEntity.url_dark;
        }
      }

      return iconFormat;
    }
    // Compatibilidade com legado: retorna string se houver fallback
    return fallbackIcon || null;
  }

  /**
   * Busca a configuração da sidebar para uma empresa
   */
  async getSidebarByCompanyId(
    companyId: number,
    userType: UserType,
  ): Promise<any[]> {
    try {
      // Buscar a empresa
      const company = await this.companiesRepository.findOne({
        where: { id: companyId },
      });

      if (!company) {
        throw new NotFoundException(
          `Empresa com ID ${companyId} não encontrada`,
        );
      }

      // Se não houver plano associado, retornar array vazio
      if (!company.plan_id) {
        return [];
      }

      // Buscar todos os plan_modules do plano, ordenados por orderIndex
      const planModules = await this.planModulesRepository.find({
        where: {
          planId: company.plan_id,
          active: true,
        },
        order: {
          orderIndex: 'ASC',
        },
      });

      if (planModules.length === 0) {
        return [];
      }

      // Buscar os módulos correspondentes com relacionamento de ícone
      const moduleIds = planModules.map((pm) => pm.moduleId);
      const modules = await this.modulesRepository.find({
        where: moduleIds.map((id) => ({ id })),
        relations: ['iconEntity'],
      });

      // Criar um mapa de módulos por ID
      const modulesMap = new Map(modules.map((m) => [m.id, m]));

      // Construir a estrutura da sidebar
      const sidebarModules: any[] = [];

      for (const planModule of planModules) {
        const module = modulesMap.get(planModule.moduleId);

        if (!module || !module.active) {
          continue;
        }

        // Verificar se o usuário tem acesso ao módulo
        if (!this.hasAccessToModule(module.allowedRoles, userType)) {
          continue;
        }

        // Buscar todos os grupos do módulo
        const groups = await this.planGroupsRepository.find({
          where: {
            planModuleId: planModule.id,
            active: true,
          },
          order: {
            orderIndex: 'ASC',
          },
        });

        // Buscar todos os itens do módulo de uma vez (com e sem grupo)
        const allItems = await this.planItemsRepository.find({
          where: {
            planModuleId: planModule.id,
            active: true,
          },
          relations: ['cadastro', 'cadastro.iconEntity'],
          order: {
            orderIndex: 'ASC',
          },
        });

        // Separar itens por grupo e itens sem grupo
        const itemsByGroupId = new Map<number, typeof allItems>();
        const itemsWithoutGroup: typeof allItems = [];

        for (const item of allItems) {
          if (!item.cadastro || !item.cadastro.active) {
            continue;
          }

          if (item.groupId === null) {
            itemsWithoutGroup.push(item);
          } else {
            if (!itemsByGroupId.has(item.groupId)) {
              itemsByGroupId.set(item.groupId, []);
            }
            itemsByGroupId.get(item.groupId)!.push(item);
          }
        }

        // Construir features (grupos + itens sem grupo)
        const features: any[] = [];
        const cadastrosInGroups = new Set<number>(); // Para evitar duplicação

        // Adicionar grupos com seus itens
        for (const group of groups) {
          const groupItems = itemsByGroupId.get(group.id) || [];

          const groupFeatures = groupItems.map((item) => {
            cadastrosInGroups.add(item.cadastroId);
            return {
              type: item.cadastro.type,
              name: item.cadastro.code.toLowerCase(),
              description: item.cadastro.name,
              icon: this.formatIcon(
                item.cadastro.iconEntity,
                item.cadastro.icon || 'FileText',
              ),
              route: item.cadastro.route,
            };
          });

          if (groupFeatures.length > 0) {
            features.push({
              type: 'group',
              name: group.name.toLowerCase(),
              description: group.name,
              icon: group.icon || 'Folder', // PlanGroup ainda usa string (legado)
              route: null,
              features: groupFeatures,
            });
          }
        }

        // Adicionar apenas itens sem grupo que NÃO estão em nenhum grupo
        const directFeatures = itemsWithoutGroup
          .filter((item) => !cadastrosInGroups.has(item.cadastroId))
          .map((item) => ({
            type: item.cadastro.type,
            name: item.cadastro.code.toLowerCase(),
            description: item.cadastro.name,
            icon: this.formatIcon(
              item.cadastro.iconEntity,
              item.cadastro.icon || 'FileText',
            ),
            route: item.cadastro.route,
          }));

        features.push(...directFeatures);

        // Adicionar módulo à sidebar apenas se tiver features
        if (features.length > 0) {
          sidebarModules.push({
            id: module.id,
            type: 'module',
            name: module.code,
            description: module.name,
            icon: this.formatIcon(module.iconEntity, module.icon || 'Package'),
            allowed_roles: module.allowedRoles,
            features: features,
          });
        }
      }

      return sidebarModules;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao buscar sidebar: ${error.message}`,
      );
    }
  }
}

