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
import { BillsToPayService } from "./bills-to-pay.service";
import { AuthTokenGuard } from "../../auth/guards/auth-token.guard";
import { CompanyAccessGuard } from "../../auth/guards/company-access.guard";
import { UseCompany } from "../../common/decorators/use-company.decorator";

@UseGuards(AuthTokenGuard, CompanyAccessGuard)
@UseCompany()
@Controller("companies/:companyId/marvee/bills-to-pay")
export class BillsToPayController {
  constructor(private readonly billsToPayService: BillsToPayService) {}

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
      status?: "pending" | "paid" | "overdue" | "canceled" | string;
      dateStart?: string;
      dateEnd?: string;
      sort?: string;
      page?: number | string;
      pageSize?: number | string;
    }
  ) {
    // Normalizar tipos dos parâmetros
    const normalizedFilters: {
      search?: string;
      status?: "pending" | "paid" | "overdue" | "canceled";
      dateStart?: string;
      dateEnd?: string;
      sort?: string;
      page?: number;
      pageSize?: number;
    } = {
      ...filters,
      status:
        filters.status &&
        ["pending", "paid", "overdue", "canceled"].includes(filters.status)
          ? (filters.status as "pending" | "paid" | "overdue" | "canceled")
          : undefined,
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

    return this.billsToPayService.findAll(companyId, normalizedFilters);
  }
}

