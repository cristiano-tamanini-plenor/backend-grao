import { Controller, Get, Post, Query, UseGuards, UsePipes, ValidationPipe, Param, ParseIntPipe, UseInterceptors } from "@nestjs/common";
import { ChargesService } from "./charges.service";
import { AuthTokenGuard } from "../../auth/guards/auth-token.guard";
import { CompanyAccessGuard } from "../../auth/guards/company-access.guard";
import { UseCompany } from "../../common/decorators/use-company.decorator";
import { AsaasTokenInterceptor } from "../integration/interceptors/asaas-token.interceptor";
import { AsaasTokenParam } from "../integration/decorators/asaas-token.decorator";

@UseGuards(AuthTokenGuard, CompanyAccessGuard)
@UseCompany()
@UseInterceptors(AsaasTokenInterceptor)
@Controller("companies/:companyId/asaas/charges")
export class ChargesController {
  constructor(private readonly chargesService: ChargesService) {}

  @Get()
  @UsePipes(
    new ValidationPipe({
      whitelist: false, // Permite qualquer propriedade
      forbidNonWhitelisted: false, // Não bloqueia propriedades não listadas
      transform: false, // Não transforma os dados
    })
  )
  findAll(
    @Param('companyId', ParseIntPipe) companyId: number,
    @Query() filters: Record<string, any>,
    @AsaasTokenParam() token: string
  ) {
    return this.chargesService.findAll(companyId, filters, token);
  }

  @Get(':chargeId')
  findOne(
    @Param('companyId', ParseIntPipe) companyId: number,
    @Param('chargeId') chargeId: string,
    @AsaasTokenParam() token: string
  ) {
    return this.chargesService.findOne(chargeId, token);
  }

  @Post('post-sale-marvee/:chargeId')
  postSaleMarvee(
    @Param('companyId', ParseIntPipe) companyId: number,
    @Param('chargeId') chargeId: string,
    @AsaasTokenParam() token: string
  ) {
    return this.chargesService.postSaleMarvee(chargeId, token);
  }
  
}
