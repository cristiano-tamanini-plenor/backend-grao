import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EmailService } from './email.service';
import { CompanyEmailConfig } from '../company_email_config/entities/company-email-config.entity';

@Module({
  imports: [TypeOrmModule.forFeature([CompanyEmailConfig])],
  providers: [EmailService],
  exports: [EmailService],
})
export class EmailModule {}

