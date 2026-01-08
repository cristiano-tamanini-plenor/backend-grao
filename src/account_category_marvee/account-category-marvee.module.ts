import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccountCategoryMarveeService } from './account-category-marvee.service';
import { AccountCategoryMarveeController } from './account-category-marvee.controller';
import { AccountCategoryMarvee } from './entities/account-category-marvee.entity';
import { AccountCategory } from '../account_categories/entities/account-category.entity';
import { UserCompanyModule } from '../user_company/user-company.module';
import { forwardRef } from '@nestjs/common';

@Module({
  imports: [
    TypeOrmModule.forFeature([AccountCategoryMarvee, AccountCategory]),
    forwardRef(() => UserCompanyModule), // Necessário para o CompanyAccessGuard
  ],
  controllers: [AccountCategoryMarveeController],
  providers: [AccountCategoryMarveeService],
  exports: [AccountCategoryMarveeService],
})
export class AccountCategoryMarveeModule {}

