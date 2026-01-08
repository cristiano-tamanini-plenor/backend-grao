import { Module, forwardRef } from "@nestjs/common";
import { CategoriesController } from "./categories.controller";
import { CategoriesService } from "./categories.service";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Company } from "../../companies/entities/company.entity";
import { AccountCategoryMarvee } from "../../account_category_marvee/entities/account-category-marvee.entity";
import { UserCompanyModule } from "../../user_company/user-company.module";
import { MarveeApiModule } from "../utils/marvee-api.module";
import { AccountCategoriesModule } from "../../account_categories/account-categories.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([Company, AccountCategoryMarvee]),
    MarveeApiModule,
    forwardRef(() => UserCompanyModule), // Necessário para o CompanyAccessGuard
    forwardRef(() => AccountCategoriesModule), // Importar módulo de categorias internas
  ],
  controllers: [CategoriesController],
  providers: [CategoriesService],
  exports: [CategoriesService],
})
export class CategoriesModule {}

