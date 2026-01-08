import { Module, forwardRef } from "@nestjs/common";
import { GerencialExtractController } from "./gerencial-extract.controller";
import { GerencialExtractService } from "./gerencial-extract.service";
import { ExtractModule } from "../extract/extract.module";
import { UserCompanyModule } from "../../user_company/user-company.module";

@Module({
  imports: [
    ExtractModule, // Importa o módulo de extrato para usar o ExtractService
    forwardRef(() => UserCompanyModule), // Necessário para o CompanyAccessGuard
  ],
  controllers: [GerencialExtractController],
  providers: [GerencialExtractService],
  exports: [GerencialExtractService],
})
export class GerencialExtractModule {}

