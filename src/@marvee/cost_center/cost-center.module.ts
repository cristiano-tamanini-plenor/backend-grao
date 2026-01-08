import { Module, forwardRef } from "@nestjs/common";
import { CostCenterController } from "./cost-center.controller";
import { CostCenterService } from "./cost-center.service";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Company } from "../../companies/entities/company.entity";
import { UserCompanyModule } from "../../user_company/user-company.module";
import { MarveeApiModule } from "../utils/marvee-api.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([Company]),
    MarveeApiModule,
    forwardRef(() => UserCompanyModule), // Necessário para o CompanyAccessGuard
  ],
  controllers: [CostCenterController],
  providers: [CostCenterService],
  exports: [CostCenterService],
})
export class CostCenterModule {}

