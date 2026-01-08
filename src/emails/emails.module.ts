import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EmailsService } from './emails.service';
import { EmailsController } from './emails.controller';
import { Email } from './entities/email.entity';
import { Company } from '../companies/entities/company.entity';
import { CompanyEmailConfig } from '../company_email_config/entities/company-email-config.entity';
import { AuthModule } from '../auth/auth.module';
import { UserCompanyModule } from '../user_company/user-company.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Email, Company, CompanyEmailConfig]),
    AuthModule,
    forwardRef(() => UserCompanyModule), // Necessário para o CompanyAccessGuard
  ],
  controllers: [EmailsController],
  providers: [EmailsService],
  exports: [EmailsService],
})
export class EmailsModule {}

