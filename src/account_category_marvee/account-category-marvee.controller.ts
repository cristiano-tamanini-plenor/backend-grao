import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { AccountCategoryMarveeService } from './account-category-marvee.service';
import { CreateAccountCategoryMarveeDto } from './dto/create-account-category-marvee.dto';
import { UpdateAccountCategoryMarveeDto } from './dto/update-account-category-marvee.dto';
import { AuthTokenGuard } from '../auth/guards/auth-token.guard';
import { CompanyAccessGuard } from '../auth/guards/company-access.guard';
import { UseCompany } from '../common/decorators/use-company.decorator';

@UseGuards(AuthTokenGuard, CompanyAccessGuard)
@UseCompany()
@Controller('companies/:companyId/account-category-marvee')
export class AccountCategoryMarveeController {
  constructor(
    private readonly accountCategoryMarveeService: AccountCategoryMarveeService
  ) {}

  @Post()
  create(
    @Param('companyId', ParseIntPipe) companyId: number,
    @Body() createDto: CreateAccountCategoryMarveeDto
  ) {
    return this.accountCategoryMarveeService.create(companyId, createDto);
  }

  @Get()
  findAll(@Param('companyId', ParseIntPipe) companyId: number) {
    return this.accountCategoryMarveeService.findAll(companyId);
  }

  @Get('by-category/:accountCategoryId')
  findByAccountCategory(
    @Param('companyId', ParseIntPipe) companyId: number,
    @Param('accountCategoryId', ParseIntPipe) accountCategoryId: number
  ) {
    return this.accountCategoryMarveeService.findAll(
      companyId,
      accountCategoryId
    );
  }

  @Get(':id')
  findOne(
    @Param('companyId', ParseIntPipe) companyId: number,
    @Param('id', ParseIntPipe) id: number
  ) {
    return this.accountCategoryMarveeService.findOne(companyId, id);
  }

  @Put(':id')
  update(
    @Param('companyId', ParseIntPipe) companyId: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() updateDto: UpdateAccountCategoryMarveeDto
  ) {
    return this.accountCategoryMarveeService.update(companyId, id, updateDto);
  }

  @Delete(':id')
  remove(
    @Param('companyId', ParseIntPipe) companyId: number,
    @Param('id', ParseIntPipe) id: number
  ) {
    return this.accountCategoryMarveeService.remove(companyId, id);
  }
}

