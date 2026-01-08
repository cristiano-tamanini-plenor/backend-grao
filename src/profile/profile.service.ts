import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { Repository } from 'typeorm';
import { HashingService } from 'src/auth/hashing/hashing.service';
import { TokenPayloadDto } from 'src/auth/dto/token-payload.dto';
import { AvatarService } from './services/avatar.service';

@Injectable()
export class ProfileService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly hashingService: HashingService,
    private readonly avatarService: AvatarService,
  ) {}

  async updateProfile(
    userId: number,
    updateProfileDto: UpdateProfileDto,
    tokenPayload: TokenPayloadDto,
  ) {
    // VALIDAÇÃO CRÍTICA: Apenas o próprio usuário pode atualizar seu perfil
    // NÃO permitir DEVELOPER ou qualquer outro usuário atualizar perfil de outro usuário
    if (userId !== tokenPayload.userId) {
      throw new ForbiddenException(
        'Você não tem permissão para atualizar este perfil',
      );
    }

    // Buscar usuário existente
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    // Detectar se está tentando mudar senha
    const isChangingPassword = !!(
      updateProfileDto.currentPassword ||
      updateProfileDto.newPassword ||
      updateProfileDto.confirmPassword
    );

    // Lógica de mudança de senha
    if (isChangingPassword) {
      // Todos os campos de senha devem ser fornecidos
      if (
        !updateProfileDto.currentPassword ||
        !updateProfileDto.newPassword ||
        !updateProfileDto.confirmPassword
      ) {
        throw new BadRequestException(
          'Todos os campos de senha (currentPassword, newPassword, confirmPassword) são obrigatórios para alteração de senha',
        );
      }

      // Verificar se senha atual está correta
      const isCurrentPasswordValid = await this.hashingService.compare(
        updateProfileDto.currentPassword,
        user.password,
      );

      if (!isCurrentPasswordValid) {
        throw new BadRequestException('A senha atual informada está incorreta');
      }

      // Verificar se nova senha e confirmação conferem
      if (
        updateProfileDto.newPassword !== updateProfileDto.confirmPassword
      ) {
        throw new BadRequestException(
          'A nova senha e a confirmação não coincidem',
        );
      }

      // Verificar se a nova senha é diferente da senha atual
      const isNewPasswordDifferent = !(await this.hashingService.compare(
        updateProfileDto.newPassword,
        user.password,
      ));

      if (!isNewPasswordDifferent) {
        throw new BadRequestException(
          'A nova senha deve ser diferente da senha atual',
        );
      }
    }

    // Verificar se email já está em uso por outro usuário
    if (updateProfileDto.email !== user.email) {
      const existingUser = await this.userRepository.findOne({
        where: { email: updateProfileDto.email },
      });
      if (existingUser && existingUser.id !== userId) {
        throw new BadRequestException(
          'Este email já está em uso por outro usuário',
        );
      }
    }

    const updateData: Partial<User> = {
      name: updateProfileDto.name,
      email: updateProfileDto.email,
    };

    // Atualizar senha se necessário
    if (isChangingPassword && updateProfileDto.newPassword) {
      const newPasswordHash = await this.hashingService.hash(
        updateProfileDto.newPassword,
      );
      updateData.password = newPasswordHash;
    }

    // Processar avatar se fornecido
    if (updateProfileDto.avatar !== undefined) {
      if (updateProfileDto.avatar === '' || updateProfileDto.avatar === null) {
        // Remover avatar
        if (user.avatar) {
          await this.avatarService.removeAvatar(user.avatar);
        }
        updateData.avatar = null;
      } else {
        // Processar novo avatar
        const avatarUrl = await this.avatarService.processAvatar(
          updateProfileDto.avatar,
          user.id,
          user.avatar,
        );
        updateData.avatar = avatarUrl;
      }
    }

    // Atualizar usuário
    await this.userRepository.update(userId, updateData);

    // Retornar usuário atualizado
    const updatedUser = await this.userRepository.findOne({
      where: { id: userId },
    });

    // Retornar dados no formato esperado pela documentação
    return {
      data: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        avatar: updatedUser.avatar,
        type_user: updatedUser.type_user,
        status: updatedUser.status,
        createdAt: updatedUser.createdAt,
        updatedAt: updatedUser.updatedAt,
      },
    };
  }
}

