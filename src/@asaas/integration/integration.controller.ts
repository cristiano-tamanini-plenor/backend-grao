import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  ParseIntPipe,
  UseGuards,
  HttpCode,
  HttpStatus,
  UseInterceptors,
} from "@nestjs/common";
import { IntegrationService } from "./integration.service";
import { AsaasIntegrationService } from "./services/asaas-integration.service";
import { CreateAsaasIntegrationDto } from "./dto/create-asaas-integration.dto";
import { AuthTokenGuard } from "../../auth/guards/auth-token.guard";
import { CompanyAccessGuard } from "../../auth/guards/company-access.guard";
import { UseCompany } from "../../common/decorators/use-company.decorator";
import { AsaasTokenInterceptor } from "./interceptors/asaas-token.interceptor";
import { AsaasTokenParam } from "./decorators/asaas-token.decorator";

@UseGuards(AuthTokenGuard, CompanyAccessGuard)
@UseCompany()
@Controller("companies/:companyId/asaas/integration")
export class IntegrationController {
  constructor(
    private readonly integrationService: IntegrationService,
    private readonly asaasIntegrationService: AsaasIntegrationService
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createIntegration(
    @Param("companyId", ParseIntPipe) companyId: number,
    @Body() createAsaasIntegrationDto: CreateAsaasIntegrationDto
  ) {
    await this.asaasIntegrationService.saveIntegration(
      companyId,
      createAsaasIntegrationDto.token
    );
    return {
      message: "Integração do Asaas configurada com sucesso",
      success: true,
    };
  }

  @Get("status")
  async getStatus(@Param("companyId", ParseIntPipe) companyId: number) {
    const hasIntegration =
      await this.asaasIntegrationService.hasIntegration(companyId);
    return {
      hasIntegration,
      message: hasIntegration
        ? "Integração configurada"
        : "Integração não configurada",
    };
  }

  @Get("balance")
  @UseInterceptors(AsaasTokenInterceptor)
  getBalance(
    @Param("companyId", ParseIntPipe) companyId: number,
    @AsaasTokenParam() token: string
  ) {
    return this.integrationService.getBalance(token);
  }
}
