import { Module, forwardRef } from "@nestjs/common";
import { CustomersController } from "./customers.controller";
import { CustomersService } from "./customers.service";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Company } from "../../companies/entities/company.entity";
import { Customers } from "../../customers/entities/customer.entity";
import { UserCompanyModule } from "../../user_company/user-company.module";
import { MarveeApiModule } from "../utils/marvee-api.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([Company, Customers]),
    MarveeApiModule,
    forwardRef(() => UserCompanyModule), // Necessário para o CompanyAccessGuard
  ],
  controllers: [CustomersController],
  providers: [CustomersService],
  exports: [CustomersService],
})
export class CustomersModule {}

