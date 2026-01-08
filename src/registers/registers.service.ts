import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Register } from './entities/register.entity';
import { CreateCadastroDto } from './dto/create-cadastro.dto';
import { UpdateCadastroDto } from './dto/update-cadastro.dto';
import { Icon } from '../icons/entities/icon.entity';

@Injectable()
export class RegistersService {
  constructor(
    @InjectRepository(Register)
    private readonly registersRepository: Repository<Register>,
    @InjectRepository(Icon)
    private readonly iconsRepository: Repository<Icon>,
  ) {}

  async create(createCadastroDto: CreateCadastroDto): Promise<Register> {
    try {
      // Verificar se o código já existe
      const existingRegister = await this.registersRepository.findOne({
        where: { code: createCadastroDto.code.toUpperCase() },
      });

      if (existingRegister) {
        throw new ConflictException(
          `Já existe um cadastro com o código ${createCadastroDto.code}`,
        );
      }

      // Validar icon_id se fornecido
      if (createCadastroDto.icon_id !== null && createCadastroDto.icon_id !== undefined) {
        const icon = await this.iconsRepository.findOne({
          where: { id: createCadastroDto.icon_id },
        });

        if (!icon) {
          throw new NotFoundException(
            `Ícone com ID ${createCadastroDto.icon_id} não encontrado`,
          );
        }
      }

      // Normalizar o código para maiúsculas
      const { icon_id, ...restDto } = createCadastroDto;
      const registerData = {
        ...restDto,
        code: createCadastroDto.code.toUpperCase(),
        active: createCadastroDto.active ?? true,
        iconId: icon_id ?? null,
      };

      const register = this.registersRepository.create(registerData);
      return await this.registersRepository.save(register);
    } catch (error) {
      if (
        error instanceof ConflictException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new BadRequestException(`Erro ao criar cadastro: ${error.message}`);
    }
  }

  async findAll(orderBy: string = 'id', orderDirection: 'ASC' | 'DESC' = 'ASC'): Promise<Register[]> {
    try {
      // Validar campos permitidos para ordenação
      const allowedOrderFields = ['id', 'name', 'code', 'type', 'active', 'createdAt', 'updatedAt'];
      const validOrderBy = allowedOrderFields.includes(orderBy) ? orderBy : 'id';
      const validOrderDirection = orderDirection === 'DESC' ? 'DESC' : 'ASC';

      return await this.registersRepository.find({
        relations: ['iconEntity'],
        order: {
          [validOrderBy]: validOrderDirection,
        },
      });
    } catch (error) {
      throw new BadRequestException(
        `Erro ao listar cadastros: ${error.message}`,
      );
    }
  }

  async findOne(id: number): Promise<Register> {
    try {
      const register = await this.registersRepository.findOne({
        where: { id },
        relations: ['iconEntity'],
      });

      if (!register) {
        throw new NotFoundException(`Cadastro com ID ${id} não encontrado`);
      }

      return register;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao buscar cadastro: ${error.message}`,
      );
    }
  }

  async update(
    id: number,
    updateCadastroDto: UpdateCadastroDto,
  ): Promise<Register> {
    try {
      const existingRegister = await this.registersRepository.findOne({
        where: { id },
      });

      if (!existingRegister) {
        throw new NotFoundException(`Cadastro com ID ${id} não encontrado`);
      }

      // Se o código está sendo alterado, verificar se já existe
      if (updateCadastroDto.code) {
        const normalizedCode = updateCadastroDto.code.toUpperCase();
        if (normalizedCode !== existingRegister.code) {
          const codeExists = await this.registersRepository.findOne({
            where: { code: normalizedCode },
          });

          if (codeExists) {
            throw new ConflictException(
              `Já existe um cadastro com o código ${normalizedCode}`,
            );
          }
        }
        updateCadastroDto.code = normalizedCode;
      }

      // Validar icon_id se está sendo alterado
      if (updateCadastroDto.icon_id !== undefined) {
        const newIconId = updateCadastroDto.icon_id ?? null;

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
      const updateData: any = { ...updateCadastroDto };
      if (updateCadastroDto.icon_id !== undefined) {
        updateData.iconId = updateCadastroDto.icon_id;
        delete updateData.icon_id;
      }

      // Atualizar o cadastro
      await this.registersRepository.update(id, updateData);

      // Retornar o cadastro atualizado
      const updatedRegister = await this.registersRepository.findOne({
        where: { id },
        relations: ['iconEntity'],
      });

      return updatedRegister;
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ConflictException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao atualizar cadastro: ${error.message}`,
      );
    }
  }

  async remove(id: number): Promise<void> {
    try {
      const register = await this.registersRepository.findOne({
        where: { id },
      });

      if (!register) {
        throw new NotFoundException(`Cadastro com ID ${id} não encontrado`);
      }

      // TODO: Verificar se o cadastro está em uso antes de excluir
      // Por enquanto, apenas excluir
      await this.registersRepository.remove(register);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao excluir cadastro: ${error.message}`,
      );
    }
  }
}

