import {
  Controller,
  Post,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { EditValueSaleService } from './edit-value-sale.service';
import { EditValueSaleDto } from './dto/edit-value-sale.dto';
import { AuthTokenGuard } from '../../auth/guards/auth-token.guard';
import { CompanyAccessGuard } from '../../auth/guards/company-access.guard';
import { UseCompany } from '../../common/decorators/use-company.decorator';

@UseGuards(AuthTokenGuard, CompanyAccessGuard)
@UseCompany()
@Controller('company/:company_id/edit_value_sale')
export class EditValueSaleController {
  constructor(
    private readonly editValueSaleService: EditValueSaleService,
  ) {}

  @Post()
  @UsePipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  )
  async editValueSale(
    @Param('company_id', ParseIntPipe) companyId: number,
    @Body() editValueSaleDto: EditValueSaleDto,
  ) {
    return this.editValueSaleService.editValueSale(
      companyId,
      editValueSaleDto,
    );
  }
}

