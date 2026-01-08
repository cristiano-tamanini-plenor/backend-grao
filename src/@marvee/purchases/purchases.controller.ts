import {
  Controller,
  Get,
  Query,
  UseGuards,
  UsePipes,
  ValidationPipe,
  Param,
  ParseIntPipe,
  BadRequestException,
} from "@nestjs/common";
import { PurchasesService } from "./purchases.service";
import { AuthTokenGuard } from "../../auth/guards/auth-token.guard";
import { CompanyAccessGuard } from "../../auth/guards/company-access.guard";
import { UseCompany } from "../../common/decorators/use-company.decorator";

@UseGuards(AuthTokenGuard, CompanyAccessGuard)
@UseCompany()
@Controller("companies/:companyId/marvee/purchases")
export class PurchasesController {
  constructor(private readonly purchasesService: PurchasesService) {}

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
      dateStart?: string;
      dateEnd?: string;
      category_id?: number | string;
      situations?: string | string[];
      payment_methods?: string | string[];
      accounts?: number | number[] | string | string[];
      page?: number | string;
      pageSize?: number | string;
    }
  ) {
    // Normalizar tipos dos parâmetros
    const normalizedFilters = {
      ...filters,
      category_id:
        filters.category_id !== undefined && filters.category_id !== null
          ? typeof filters.category_id === 'string'
            ? parseInt(filters.category_id, 10)
            : filters.category_id
          : undefined,
      page:
        filters.page !== undefined && filters.page !== null
          ? typeof filters.page === 'string'
            ? parseInt(filters.page, 10)
            : filters.page
          : undefined,
      pageSize:
        filters.pageSize !== undefined && filters.pageSize !== null
          ? typeof filters.pageSize === 'string'
            ? parseInt(filters.pageSize, 10)
            : filters.pageSize
          : undefined,
      accounts:
        filters.accounts !== undefined && filters.accounts !== null
          ? Array.isArray(filters.accounts)
            ? filters.accounts.map((a) =>
                typeof a === 'string' ? parseInt(a, 10) : a,
              )
            : typeof filters.accounts === 'string'
              ? [parseInt(filters.accounts, 10)]
              : [filters.accounts]
          : undefined,
    };

    return this.purchasesService.findAll(companyId, normalizedFilters);
  }

  @Get("by-code-reference")
  @UsePipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: false,
      transform: true,
    })
  )
  findOneByCodeReference(
    @Param("companyId", ParseIntPipe) companyId: number,
    @Query("code_reference") codeReference: string,
    @Query("dateStart") dateStart: string,
    @Query("dateEnd") dateEnd: string
  ) {
    if (!codeReference) {
      throw new BadRequestException("code_reference é obrigatório");
    }
    if (!dateStart) {
      throw new BadRequestException("dateStart é obrigatório");
    }
    if (!dateEnd) {
      throw new BadRequestException("dateEnd é obrigatório");
    }

    return this.purchasesService.findOneByCodeReference(
      companyId,
      codeReference,
      dateStart,
      dateEnd
    );
  }
}

