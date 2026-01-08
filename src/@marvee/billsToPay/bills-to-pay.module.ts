import { Module, forwardRef } from "@nestjs/common";
import { BillsToPayController } from "./bills-to-pay.controller";
import { BillsToPayService } from "./bills-to-pay.service";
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
  controllers: [BillsToPayController],
  providers: [BillsToPayService],
  exports: [BillsToPayService],
})
export class BillsToPayModule {}

