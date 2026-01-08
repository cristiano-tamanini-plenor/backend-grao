import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccountCategoriesService } from './account-categories.service';
import { AccountCategoriesController } from './account-categories.controller';
import { AccountCategory } from './entities/account-category.entity';
import { Company } from '../companies/entities/company.entity';
import { AccountCategoryMarvee } from '../account_category_marvee/entities/account-category-marvee.entity';
import { UserCompanyModule } from '../user_company/user-company.module';
import { CategoriesModule } from '../@marvee/categories/categories.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([AccountCategory, Company, AccountCategoryMarvee]),
    forwardRef(() => UserCompanyModule), // Necessário para o CompanyAccessGuard
    forwardRef(() => CategoriesModule), // Importar módulo de categorias da Marvee com forwardRef
  ],
  controllers: [AccountCategoriesController],
  providers: [AccountCategoriesService],
  exports: [AccountCategoriesService],
})
export class AccountCategoriesModule {}

