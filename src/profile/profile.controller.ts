import {
  Controller,
  Patch,
  Body,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ProfileService } from './profile.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { TokenPayloadParam } from 'src/auth/params/token-payload.param';
import { TokenPayloadDto } from 'src/auth/dto/token-payload.dto';
import { AuthTokenGuard } from 'src/auth/guards/auth-token.guard';

@UseGuards(AuthTokenGuard)
@Controller('profile')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Throttle({ default: { limit: 10, ttl: 3600000 } }) // 10 requests per hour
  @Patch()
  updateProfile(
    @Body() updateProfileDto: UpdateProfileDto,
    @TokenPayloadParam() tokenPayload: TokenPayloadDto,
  ) {
    // O ID do usuário vem do token (tokenPayload.userId)
    // Não precisa de ID na rota, pois o usuário só pode atualizar seu próprio perfil
    return this.profileService.updateProfile(
      tokenPayload.userId,
      updateProfileDto,
      tokenPayload,
    );
  }
}

