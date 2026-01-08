import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserProfile } from './entities/user_profile.entity';
import { CreateUserProfileDto } from './dto/create-user_profile.dto';
import { UpdateUserProfileDto } from './dto/update-user_profile.dto';

@Injectable()
export class UserProfilesService {
  constructor(
    @InjectRepository(UserProfile)
    private readonly userProfilesRepository: Repository<UserProfile>,
  ) {}

  async create(
    companyId: number,
    createUserProfileDto: CreateUserProfileDto,
  ): Promise<UserProfile> {
    try {
      // Verificar se já existe um perfil com o mesmo nome na empresa
      const existingProfile = await this.userProfilesRepository.findOne({
        where: {
          name: createUserProfileDto.name,
          company_id: companyId,
        },
      });

      if (existingProfile) {
        throw new ConflictException(
          `Já existe um perfil com o nome ${createUserProfileDto.name} nesta empresa`,
        );
      }

      const profile = this.userProfilesRepository.create({
        ...createUserProfileDto,
        company_id: companyId,
      });
      return await this.userProfilesRepository.save(profile);
    } catch (error) {
      if (error instanceof ConflictException) {
        throw error;
      }
      throw new BadRequestException(`Erro ao criar perfil: ${error.message}`);
    }
  }

  async findAll(companyId: number): Promise<UserProfile[]> {
    try {
      return await this.userProfilesRepository.find({
        where: { company_id: companyId },
        order: { name: 'ASC' },
      });
    } catch (error) {
      throw new BadRequestException(
        `Erro ao listar perfis: ${error.message}`,
      );
    }
  }

  async findOne(companyId: number, id: number): Promise<UserProfile> {
    try {
      const profile = await this.userProfilesRepository.findOne({
        where: { id, company_id: companyId },
      });

      if (!profile) {
        throw new NotFoundException(
          `Perfil com ID ${id} não encontrado nesta empresa`,
        );
      }

      return profile;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao buscar perfil: ${error.message}`,
      );
    }
  }

  async update(
    companyId: number,
    id: number,
    updateUserProfileDto: UpdateUserProfileDto,
  ): Promise<UserProfile> {
    try {
      const existingProfile = await this.userProfilesRepository.findOne({
        where: { id, company_id: companyId },
      });

      if (!existingProfile) {
        throw new NotFoundException(
          `Perfil com ID ${id} não encontrado nesta empresa`,
        );
      }

      // Se o nome está sendo alterado, verificar se já existe na mesma empresa
      if (updateUserProfileDto.name) {
        const nameExists = await this.userProfilesRepository.findOne({
          where: {
            name: updateUserProfileDto.name,
            company_id: companyId,
          },
        });

        if (nameExists && nameExists.id !== id) {
          throw new ConflictException(
            `Já existe um perfil com o nome ${updateUserProfileDto.name} nesta empresa`,
          );
        }
      }

      await this.userProfilesRepository.update(id, updateUserProfileDto);

      const updatedProfile = await this.userProfilesRepository.findOne({
        where: { id, company_id: companyId },
      });

      return updatedProfile;
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ConflictException
      ) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao atualizar perfil: ${error.message}`,
      );
    }
  }

  async remove(companyId: number, id: number): Promise<void> {
    try {
      const profile = await this.userProfilesRepository.findOne({
        where: { id, company_id: companyId },
      });

      if (!profile) {
        throw new NotFoundException(
          `Perfil com ID ${id} não encontrado nesta empresa`,
        );
      }

      // TODO: Verificar se o perfil está em uso antes de excluir
      // Por enquanto, apenas excluir
      await this.userProfilesRepository.remove(profile);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao excluir perfil: ${error.message}`,
      );
    }
  }
}
