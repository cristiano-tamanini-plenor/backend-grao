import { Module, forwardRef } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { GerencialPlanService } from "./gerencial-plan.service";
import { GerencialPlanController } from "./gerencial-plan.controller";
import { GerencialPlan } from "./entities/gerencial-plan.entity";
import { GerencialPlanResult } from "./entities/gerencial-plan-result.entity";
import { AccountCategory } from "../account_categories/entities/account-category.entity";
import { Company } from "../companies/entities/company.entity";
import { UserCompanyModule } from "../user_company/user-company.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      GerencialPlan,
      GerencialPlanResult,
      AccountCategory,
      Company,
    ]),
    forwardRef(() => UserCompanyModule), // Necessário para o CompanyAccessGuard
  ],
  controllers: [GerencialPlanController],
  providers: [GerencialPlanService],
  exports: [GerencialPlanService],
})
export class GerencialPlanModule {}

