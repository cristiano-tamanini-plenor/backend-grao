import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  BadRequestException,
} from "@nestjs/common";
import { AnalystsService } from "./analysts.service";
import { CreateAnalystDto } from "./dto/create-analyst.dto";
import { UpdateAnalystDto } from "./dto/update-analyst.dto";
import { SkipCompanyAccessGuard } from "../common/decorators/skip-company-access.guard.decorator";

@SkipCompanyAccessGuard()
@Controller("analysts")
export class AnalystsController {
  constructor(private readonly analystsService: AnalystsService) {}

  @Post()
  create(@Body() createAnalystDto: CreateAnalystDto) {
    return this.analystsService.create(createAnalystDto);
  }

  @Get()
  findAll(@Query("companyId") companyId?: string) {
    const parsedCompanyId = companyId ? parseInt(companyId, 10) : undefined;
    return this.analystsService.findAll(parsedCompanyId);
  }

  @Get("clientes/available")
  listClientes(
    @Query("companyId") companyId: string,
    @Query("search") search?: string,
    @Query("sort") sort?: string,
    @Query("page") page?: string,
    @Query("pageSize") pageSize?: string
  ) {
    const parsedCompanyId = parseInt(companyId, 10);
    if (!companyId || isNaN(parsedCompanyId)) {
      throw new BadRequestException("companyId é obrigatório");
    }

    const filters: {
      search?: string;
      sort?: string;
      page?: number;
      pageSize?: number;
    } = {};

    if (search) {
      filters.search = search;
    }
    if (sort) {
      filters.sort = sort;
    }
    if (page) {
      filters.page = parseInt(page, 10);
    }
    if (pageSize) {
      filters.pageSize = parseInt(pageSize, 10);
    }

    return this.analystsService.listClientes(parsedCompanyId, filters);
  }

  @Get(":id")
  findOne(@Param("id") id: string, @Query("companyId") companyId?: string) {
    const parsedCompanyId = companyId ? parseInt(companyId, 10) : undefined;
    return this.analystsService.findOne(+id, parsedCompanyId);
  }

  @Patch(":id")
  update(@Param("id") id: string, @Body() updateAnalystDto: UpdateAnalystDto) {
    return this.analystsService.update(+id, updateAnalystDto);
  }

  @Delete(":id")
  remove(@Param("id") id: string) {
    return this.analystsService.remove(+id);
  }
}
