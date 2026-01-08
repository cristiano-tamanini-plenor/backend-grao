import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CompanyEmailConfigService } from './company-email-config.service';
import { CompanyEmailConfigController } from './company-email-config.controller';
import { CompanyEmailConfig } from './entities/company-email-config.entity';
import { Company } from '../companies/entities/company.entity';
import { AuthModule } from '../auth/auth.module';
import { UserCompanyModule } from '../user_company/user-company.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([CompanyEmailConfig, Company]),
    AuthModule, // @Global(), não precisa forwardRef
    forwardRef(() => UserCompanyModule),
  ],
  controllers: [CompanyEmailConfigController],
  providers: [CompanyEmailConfigService],
  exports: [CompanyEmailConfigService],
})
export class CompanyEmailConfigModule {}

