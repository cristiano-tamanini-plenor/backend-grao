import { Controller, Get, Query, UseGuards, UsePipes, ValidationPipe, UseInterceptors } from "@nestjs/common";
import { SubscriptionsService } from "./subscriptions.service";
import { AuthTokenGuard } from "../../auth/guards/auth-token.guard";
import { UseCompany } from "src/common/decorators/use-company.decorator";
import { CompanyAccessGuard } from "src/auth/guards/company-access.guard";
import { AsaasTokenInterceptor } from "../integration/interceptors/asaas-token.interceptor";
import { AsaasTokenParam } from "../integration/decorators/asaas-token.decorator";

@UseGuards(AuthTokenGuard, CompanyAccessGuard)
@UseCompany()
@UseInterceptors(AsaasTokenInterceptor)
@Controller("companies/:companyId/asaas/subscriptions")
export class SubscriptionsController {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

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
    return this.subscriptionsService.findAll(filters, token);
  }
}

