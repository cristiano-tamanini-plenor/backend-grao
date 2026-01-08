import {
  Controller,
  Get,
  Query,
  UseGuards,
  UsePipes,
  ValidationPipe,
  Param,
  ParseIntPipe,
} from "@nestjs/common";
import { MyDashboardService } from "./my-dashboard.service";
import { GetFaturamentoDto } from "./dto/get-faturamento.dto";
import { AuthTokenGuard } from "../auth/guards/auth-token.guard";
import { CompanyAccessGuard } from "../auth/guards/company-access.guard";
import { UseCompany } from "../common/decorators/use-company.decorator";

@UseGuards(AuthTokenGuard)
@Controller("my-dashboard")
export class MyDashboardController {
  constructor(private readonly myDashboardService: MyDashboardService) {}

  @Get("faturamento")
  @UsePipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: false,
      transform: true,
    })
  )
  getFaturamento(@Query() queryParams: GetFaturamentoDto) {
    return this.myDashboardService.getFaturamento(queryParams);
  }
}

@UseGuards(AuthTokenGuard, CompanyAccessGuard)
@UseCompany()
@Controller("companies/:companyId/my-dashboard")
export class MyDashboardCompanyController {
  constructor(private readonly myDashboardService: MyDashboardService) {}

  @Get("resumo-faturamento-mensal")
  getResumeFaturamentoMensal(
    @Query("year", ParseIntPipe) year: number,
    @Query("cost_center_id", new ParseIntPipe({ optional: true }))
    cost_center_id?: number
  ) {
    return this.myDashboardService.getResumeFaturamentoMensal(
      year,
      cost_center_id
    );
  }

  @Get("detalhes-faturamento-mensal")
  getDetailsFaturamentoMensal(
    @Param("companyId", ParseIntPipe) companyId: number,
    @Query("mes", ParseIntPipe) mes: number,
    @Query("year", ParseIntPipe) year: number,
    @Query("cost_center_id", new ParseIntPipe({ optional: true }))
    cost_center_id?: number
  ) {
    return this.myDashboardService.getDetailsFaturamentoMensal(
      mes,
      year,
      cost_center_id
    );
  }

  @Get("resumo-compras-mensal")
  getResumeComprasMensal(
    @Param("companyId", ParseIntPipe) companyId: number,
    @Query("cost_center_ids") cost_center_ids?: string
  ) {
    return this.myDashboardService.getResumeComprasMensal(
      companyId,
      cost_center_ids
    );
  }

  @Get("detalhes-compras-mensal")
  getDetailsComprasMensal(
    @Param("companyId", ParseIntPipe) companyId: number,
    @Query("mes", ParseIntPipe) mes: number,
    @Query("cost_center_ids") cost_center_ids?: string
  ) {
    return this.myDashboardService.getDetailsComprasMensal(
      companyId,
      mes,
      cost_center_ids
    );
  }

  @Get("fluxo-gerencial")
  getFluxoGerencial(
    @Param("companyId", ParseIntPipe) companyId: number,
    @Query("cost_center_ids") cost_center_ids?: string
  ) {
    return this.myDashboardService.getFluxoGerencial(
      companyId,
      cost_center_ids
    );
  }
}
