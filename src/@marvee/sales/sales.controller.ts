import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  UseGuards,
  UsePipes,
  ValidationPipe,
  Param,
  ParseIntPipe,
  BadRequestException,
} from "@nestjs/common";
import { SalesService } from "./sales.service";
import { AuthTokenGuard } from "../../auth/guards/auth-token.guard";
import { CompanyAccessGuard } from "../../auth/guards/company-access.guard";
import { UseCompany } from "../../common/decorators/use-company.decorator";
import { UpdateVendaDto } from "./dto/update-venda.dto";

@UseGuards(AuthTokenGuard, CompanyAccessGuard)
@UseCompany()
@Controller("companies/:companyId/marvee/sales")
export class SalesController {
  constructor(private readonly salesService: SalesService) {}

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
      peopleId?: string;
      search?: string;
      code?: string;
      contract_number?: string;
      situation?: string | string[];
      accounts?: number | number[] | string | string[];
      service?: number | number[] | string | string[];
      payment_method_type?: string | string[];
      nf_emission_type?: 'manual' | 'automatic';
      nf_emission_trigger?: 'DIA_FIXO' | 'DIAS_DE_ANTECEDENCIA' | 'APOS_EMISSAO_NFSE';
      category?: number | string;
      value_currency?: string;
      code_reference?: string;
      purchase_order?: string;
      service_order?: string;
      emission_date_start?: string;
      emission_date_end?: string;
      dateStart?: string;
      dateEnd?: string;
      cost_center?: string;
      page?: number | string;
      pageSize?: number | string;
    }
  ) {
    // Normalizar tipos dos parâmetros
    const normalizedFilters = {
      ...filters,
      category:
        filters.category !== undefined && filters.category !== null
          ? typeof filters.category === 'string'
            ? parseInt(filters.category, 10)
            : filters.category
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
      service:
        filters.service !== undefined && filters.service !== null
          ? Array.isArray(filters.service)
            ? filters.service.map((s) =>
                typeof s === 'string' ? parseInt(s, 10) : s,
              )
            : typeof filters.service === 'string'
              ? [parseInt(filters.service, 10)]
              : [filters.service]
          : undefined,
    };

    return this.salesService.findAll(companyId, normalizedFilters);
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

    return this.salesService.findOneByCodeReference(
      companyId,
      codeReference,
      dateStart,
      dateEnd
    );
  }

  @Post("update")
  @UsePipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    })
  )
  updateVenda(
    @Param("companyId", ParseIntPipe) companyId: number,
    @Body() updateVendaDto: UpdateVendaDto
  ) {
    return this.salesService.updateVenda(companyId, updateVendaDto);
  }
}
