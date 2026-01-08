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
} from '@nestjs/common';
import { ExtractService } from './extract.service';
import { AuthTokenGuard } from '../../auth/guards/auth-token.guard';
import { CompanyAccessGuard } from '../../auth/guards/company-access.guard';
import { UseCompany } from '../../common/decorators/use-company.decorator';

@UseGuards(AuthTokenGuard, CompanyAccessGuard)
@UseCompany()
@Controller('companies/:companyId/marvee/extract')
export class ExtractController {
  constructor(private readonly extractService: ExtractService) {}

  @Get()
  @UsePipes(
    new ValidationPipe({
      whitelist: false, // Permite qualquer propriedade
      forbidNonWhitelisted: false, // Não bloqueia propriedades não listadas
      transform: false, // Não transforma os dados
    }),
  )
  findAll(
    @Param('companyId', ParseIntPipe) companyId: number,
    @Query()
    filters: {
      dateStart?: string;
      dateEnd?: string;
      accounts?: string;
      categories?: string;
      cost_centers?: string;
      status?: string;
      page?: number;
      pageSize?: number;
    },
  ) {
    // Validar parâmetros obrigatórios
    if (!filters.dateStart) {
      throw new BadRequestException('dateStart é obrigatório');
    }

    if (!filters.dateEnd) {
      throw new BadRequestException('dateEnd é obrigatório');
    }

    return this.extractService.findAll(companyId, {
      dateStart: filters.dateStart,
      dateEnd: filters.dateEnd,
      accounts: filters.accounts,
      categories: filters.categories,
      cost_centers: filters.cost_centers,
      status: filters.status,
      page: filters.page,
      pageSize: filters.pageSize,
    });
  }
}

