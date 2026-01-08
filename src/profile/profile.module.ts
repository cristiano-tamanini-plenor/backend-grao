import { Module } from '@nestjs/common';
import { ProfileService } from './profile.service';
import { ProfileController } from './profile.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { AvatarService } from './services/avatar.service';

@Module({
  controllers: [ProfileController],
  providers: [ProfileService, AvatarService],
  imports: [TypeOrmModule.forFeature([User])],
  exports: [ProfileService],
})
export class ProfileModule {}

