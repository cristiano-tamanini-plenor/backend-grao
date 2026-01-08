import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserCompanyService } from './user-company.service';
import { UserCompanyController } from './user-company.controller';
import { UserCompaniesController } from './user-companies.controller';
import { UserCompany } from './entities/user-company.entity';
import { User } from '../users/entities/user.entity';
import { Company } from '../companies/entities/company.entity';
import { EmailModule } from '../email/email.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([UserCompany, User, Company]),
    // AuthModule é @Global(), não precisa importar
    EmailModule,
  ],
  controllers: [UserCompanyController, UserCompaniesController],
  providers: [UserCompanyService],
  exports: [UserCompanyService],
})
export class UserCompanyModule {}

