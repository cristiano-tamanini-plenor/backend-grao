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
import { CostCenterService } from "./cost-center.service";
import { AuthTokenGuard } from "../../auth/guards/auth-token.guard";
import { CompanyAccessGuard } from "../../auth/guards/company-access.guard";
import { UseCompany } from "../../common/decorators/use-company.decorator";

@UseGuards(AuthTokenGuard, CompanyAccessGuard)
@UseCompany()
@Controller("companies/:companyId/marvee/centros-de-custo")
export class CostCenterController {
  constructor(private readonly costCenterService: CostCenterService) {}

  @Get()
  @UsePipes(
    new ValidationPipe({
      whitelist: false, // Permite qualquer propriedade
      forbidNonWhitelisted: false, // Não bloqueia propriedades não listadas
      transform: false, // Não transforma os dados
    })
  )
  findAll(
    @Param("companyId", ParseIntPipe) companyId: number,
    @Query()
    filters: {
      search?: string;
      sort?: string;
      page?: number | string;
      pageSize?: number | string;
    }
  ) {
    // Normalizar tipos dos parâmetros
    const normalizedFilters: {
      search?: string;
      sort?: string;
      page?: number;
      pageSize?: number;
    } = {
      ...filters,
      page:
        filters.page !== undefined && filters.page !== null
          ? typeof filters.page === "string"
            ? parseInt(filters.page, 10)
            : filters.page
          : undefined,
      pageSize:
        filters.pageSize !== undefined && filters.pageSize !== null
          ? typeof filters.pageSize === "string"
            ? parseInt(filters.pageSize, 10)
            : filters.pageSize
          : undefined,
    };

    return this.costCenterService.findAll(companyId, normalizedFilters);
  }

  @Get(":costCenterId")
  findOne(
    @Param("companyId", ParseIntPipe) companyId: number,
    @Param("costCenterId") costCenterId: string
  ) {
    return this.costCenterService.findOne(companyId, costCenterId);
  }
}

