import { Module, forwardRef } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { CompaniesService } from "./companies.service";
import { CompaniesController } from "./companies.controller";
import { Company } from "./entities/company.entity";
import { UserCompanyModule } from "../user_company/user-company.module";
import { CertificateEncryptionService } from "./services/certificate-encryption.service";
import { Plan } from "../plans/entities/plan.entity";
import { PlansModule } from "../plans/plans.module";
import { Customers } from "../customers/entities/customer.entity";
import { CustomersModule } from "../customers/customers.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([Company, Plan, Customers]),
    forwardRef(() => UserCompanyModule),
    PlansModule,
    forwardRef(() => CustomersModule),
  ],
  controllers: [CompaniesController],
  providers: [CompaniesService, CertificateEncryptionService],
  exports: [CompaniesService, CertificateEncryptionService],
})
export class CompaniesModule {}

