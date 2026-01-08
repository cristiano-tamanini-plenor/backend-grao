import { Controller, Get, Query, UseGuards, UsePipes, ValidationPipe, UseInterceptors } from "@nestjs/common";
import { CustomersService } from "./customers.service";
import { AuthTokenGuard } from "../../auth/guards/auth-token.guard";
import { UseCompany } from "src/common/decorators/use-company.decorator";
import { CompanyAccessGuard } from "src/auth/guards/company-access.guard";
import { AsaasTokenInterceptor } from "../integration/interceptors/asaas-token.interceptor";
import { AsaasTokenParam } from "../integration/decorators/asaas-token.decorator";

@UseGuards(AuthTokenGuard, CompanyAccessGuard)
@UseCompany()
@UseInterceptors(AsaasTokenInterceptor)
@Controller("companies/:companyId/asaas/customers")
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  @Get()
  @UsePipes(
    new ValidationPipe({
      whitelist: false, // Permite qualquer propriedade
      forbidNonWhitelisted: false, // Não bloqueia propriedades não listadas
      transform: false, // Não transforma os dados
    })
  )
  findAll(
    @Query() filters: Record<string, any>,
    @AsaasTokenParam() token: string
  ) {
    return this.customersService.findAll(filters, token);
  }
}

