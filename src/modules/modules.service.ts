import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Module } from './entities/module.entity';
import { CreateModuleDto } from './dto/create-module.dto';
import { UpdateModuleDto } from './dto/update-module.dto';
import { PlanModule } from '../plans/entities/plan-module.entity';
import { Icon } from '../icons/entities/icon.entity';

@Injectable()
export class ModulesService {
  constructor(
    @InjectRepository(Module)
    private readonly modulesRepository: Repository<Module>,
    @InjectRepository(PlanModule)
    private readonly planModulesRepository: Repository<PlanModule>,
    @InjectRepository(Icon)
    private readonly iconsRepository: Repository<Icon>,
  ) {}

  async create(createModuleDto: CreateModuleDto): Promise<Module> {
    try {
      // Normalizar código para maiúsculas
      const normalizedCode = createModuleDto.code.toUpperCase();

      // Verificar se o código já existe
      const existingModuleByCode = await this.modulesRepository.findOne({
        where: { code: normalizedCode },
      });

      if (existingModuleByCode) {
        throw new ConflictException(
          `Já existe um módulo com o código ${normalizedCode}`,
        );
      }

      // Validar parentId se fornecido
      if (createModuleDto.parentId !== null && createModuleDto.parentId !== undefined) {
        const parentModule = await this.modulesRepository.findOne({
          where: { id: createModuleDto.parentId },
        });

        if (!parentModule) {
          throw new NotFoundException(
            `Módulo pai com ID ${createModuleDto.parentId} não encontrado`,
          );
        }

        // Verificar referência circular
        await this.validateNoCircularReference(
          createModuleDto.parentId,
          null,
        );
      }

      // Validar icon_id se fornecido
      if (createModuleDto.icon_id !== null && createModuleDto.icon_id !== undefined) {
        const icon = await this.iconsRepository.findOne({
          where: { id: createModuleDto.icon_id },
        });

        if (!icon) {
          throw new NotFoundException(
            `Ícone com ID ${createModuleDto.icon_id} não encontrado`,
          );
        }
      }

      const { icon_id, ...restDto } = createModuleDto;
      const moduleData = {
        ...restDto,
        code: normalizedCode,
        active: createModuleDto.active ?? true,
        parentId: createModuleDto.parentId ?? null,
        iconId: icon_id ?? null,
      };

      const module = this.modulesRepository.create(moduleData);
      return await this.modulesRepository.save(module);
    } catch (error) {
      if (
        error instanceof ConflictException ||
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new BadRequestException(`Erro ao criar módulo: ${error.message}`);
    }
  }

  async findAll(): Promise<Module[]> {
    try {
      return await this.modulesRepository.find({
        relations: ['iconEntity', 'parent', 'children'],
        order: { name: 'ASC' },
      });
    } catch (error) {
      throw new BadRequestException(
        `Erro ao listar módulos: ${error.message}`,
      );
    }
  }

  async findOne(id: number): Promise<Module> {
    try {
      const module = await this.modulesRepository.findOne({
        where: { id },
        relations: ['iconEntity', 'parent', 'children'],
      });

      if (!module) {
        throw new NotFoundException(`Módulo com ID ${id} não encontrado`);
      }

      return module;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao buscar módulo: ${error.message}`,
      );
    }
  }

  async update(id: number, updateModuleDto: UpdateModuleDto): Promise<Module> {
    try {
      const existingModule = await this.modulesRepository.findOne({
        where: { id },
      });

      if (!existingModule) {
        throw new NotFoundException(`Módulo com ID ${id} não encontrado`);
      }

      // Se o código está sendo alterado, verificar se já existe
      if (updateModuleDto.code) {
        const normalizedCode = updateModuleDto.code.toUpperCase();
        if (normalizedCode !== existingModule.code) {
          const codeExists = await this.modulesRepository.findOne({
            where: { code: normalizedCode },
          });

          if (codeExists) {
            throw new ConflictException(
              `Já existe um módulo com o código ${normalizedCode}`,
            );
          }
        }
        updateModuleDto.code = normalizedCode;
      }

      // Validar parentId se está sendo alterado
      if (updateModuleDto.parentId !== undefined) {
        const newParentId = updateModuleDto.parentId ?? null;

        // Se está tentando definir um parentId, validar
        if (newParentId !== null) {
          // Não pode ser pai de si mesmo
          if (newParentId === id) {
            throw new BadRequestException(
              'Um módulo não pode ser pai de si mesmo',
            );
          }

          const parentModule = await this.modulesRepository.findOne({
            where: { id: newParentId },
          });

          if (!parentModule) {
            throw new NotFoundException(
              `Módulo pai com ID ${newParentId} não encontrado`,
            );
          }

          // Verificar referência circular
          await this.validateNoCircularReference(newParentId, id);
        }
      }

      // Validar icon_id se está sendo alterado
      if (updateModuleDto.icon_id !== undefined) {
        const newIconId = updateModuleDto.icon_id ?? null;

        if (newIconId !== null) {
          const icon = await this.iconsRepository.findOne({
            where: { id: newIconId },
          });

          if (!icon) {
            throw new NotFoundException(
              `Ícone com ID ${newIconId} não encontrado`,
            );
          }
        }
      }

      // Preparar dados para atualização
      const updateData: any = { ...updateModuleDto };
      if (updateModuleDto.icon_id !== undefined) {
        updateData.iconId = updateModuleDto.icon_id;
        delete updateData.icon_id;
      }

      // Atualizar o módulo
      await this.modulesRepository.update(id, updateData);

      // Retornar o módulo atualizado
      const updatedModule = await this.modulesRepository.findOne({
        where: { id },
        relations: ['iconEntity', 'parent', 'children'],
      });

      return updatedModule;
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ConflictException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao atualizar módulo: ${error.message}`,
      );
    }
  }

  async remove(id: number): Promise<void> {
    try {
      const module = await this.modulesRepository.findOne({
        where: { id },
      });

      if (!module) {
        throw new NotFoundException(`Módulo com ID ${id} não encontrado`);
      }

      // Verificar se o módulo está em uso (associado a planos)
      const planModules = await this.planModulesRepository.find({
        where: { moduleId: id },
      });

      if (planModules.length > 0) {
        throw new ConflictException(
          `Não é possível excluir o módulo. Ele está associado a ${planModules.length} plano(s)`,
        );
      }

      // Verificar se tem filhos
      const children = await this.modulesRepository.find({
        where: { parentId: id },
      });

      if (children.length > 0) {
        throw new ConflictException(
          `Não é possível excluir o módulo. Ele possui ${children.length} módulo(s) filho(s)`,
        );
      }

      await this.modulesRepository.remove(module);
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ConflictException
      ) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao excluir módulo: ${error.message}`,
      );
    }
  }

  /**
   * Valida que não há referência circular na hierarquia de módulos
   */
  private async validateNoCircularReference(
    parentId: number,
    excludeId: number | null,
  ): Promise<void> {
    const visited = new Set<number>();
    let currentId: number | null = parentId;

    while (currentId !== null) {
      if (visited.has(currentId)) {
        throw new BadRequestException(
          'Referência circular detectada na hierarquia de módulos',
        );
      }

      if (currentId === excludeId) {
        throw new BadRequestException(
          'Um módulo não pode ser pai de si mesmo ou de seus ancestrais',
        );
      }

      visited.add(currentId);

      const parent = await this.modulesRepository.findOne({
        where: { id: currentId },
        select: ['id', 'parentId'],
      });

      currentId = parent?.parentId ?? null;
    }
  }
}

