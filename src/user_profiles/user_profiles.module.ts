import { Module, forwardRef } from '@nestjs/common';
import { UserProfilesService } from './user_profiles.service';
import { UserProfilesController } from './user_profiles.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserProfile } from './entities/user_profile.entity';
import { Company } from '../companies/entities/company.entity';
import { UserCompanyModule } from '../user_company/user-company.module';

@Module({
  controllers: [UserProfilesController],
  providers: [UserProfilesService],
  imports: [
    TypeOrmModule.forFeature([UserProfile, Company]),
    forwardRef(() => UserCompanyModule),
  ],
})
export class UserProfilesModule {}
