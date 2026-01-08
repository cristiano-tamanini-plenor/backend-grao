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
} from "@nestjs/common";
import { GerencialPlanService } from "./gerencial-plan.service";
import { CreateGerencialPlanDto } from "./dto/create-gerencial-plan.dto";
import { UpdateGerencialPlanDto } from "./dto/update-gerencial-plan.dto";
import { CreateGerencialPlanResultDto } from "./dto/create-gerencial-plan-result.dto";
import { AuthTokenGuard } from "../auth/guards/auth-token.guard";
import { CompanyAccessGuard } from "../auth/guards/company-access.guard";
import { UseCompany } from "../common/decorators/use-company.decorator";

@UseGuards(AuthTokenGuard, CompanyAccessGuard)
@UseCompany()
@Controller("companies/:companyId/gerencial-plan")
export class GerencialPlanController {
  constructor(private readonly gerencialPlanService: GerencialPlanService) {}

  @Get()
  findAll(@Param("companyId", ParseIntPipe) companyId: number) {
    return this.gerencialPlanService.findAll(companyId);
  }

  @Get(":id")
  findOne(
    @Param("companyId", ParseIntPipe) companyId: number,
    @Param("id", ParseIntPipe) id: number
  ) {
    return this.gerencialPlanService.findOne(companyId, id);
  }

  @Post()
  create(
    @Param("companyId", ParseIntPipe) companyId: number,
    @Body() createDto: CreateGerencialPlanDto
  ) {
    return this.gerencialPlanService.create(companyId, createDto);
  }

  @Put(":id")
  update(
    @Param("companyId", ParseIntPipe) companyId: number,
    @Param("id", ParseIntPipe) id: number,
    @Body() updateDto: UpdateGerencialPlanDto
  ) {
    return this.gerencialPlanService.update(companyId, id, updateDto);
  }

  @Delete(":id")
  remove(
    @Param("companyId", ParseIntPipe) companyId: number,
    @Param("id", ParseIntPipe) id: number
  ) {
    return this.gerencialPlanService.remove(companyId, id);
  }

  // Rotas para gerenciar resultados (categorias que compõem um resultado)

  @Post(":id/results")
  addResult(
    @Param("companyId", ParseIntPipe) companyId: number,
    @Param("id", ParseIntPipe) id: number,
    @Body() createDto: CreateGerencialPlanResultDto
  ) {
    return this.gerencialPlanService.addResult(companyId, id, createDto);
  }

  @Delete(":id/results/:resultId")
  removeResult(
    @Param("companyId", ParseIntPipe) companyId: number,
    @Param("id", ParseIntPipe) id: number,
    @Param("resultId", ParseIntPipe) resultId: number
  ) {
    return this.gerencialPlanService.removeResult(companyId, id, resultId);
  }

  @Put("reorder")
  reorderLines(
    @Param("companyId", ParseIntPipe) companyId: number,
    @Body() body: { lineIds: number[] }
  ) {
    return this.gerencialPlanService.reorderLines(companyId, body.lineIds);
  }
}

