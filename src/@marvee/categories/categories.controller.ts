import {
  Controller,
  Get,
  UseGuards,
  Param,
  ParseIntPipe,
} from "@nestjs/common";
import { CategoriesService } from "./categories.service";
import { AuthTokenGuard } from "../../auth/guards/auth-token.guard";
import { CompanyAccessGuard } from "../../auth/guards/company-access.guard";
import { UseCompany } from "../../common/decorators/use-company.decorator";

@UseGuards(AuthTokenGuard, CompanyAccessGuard)
@UseCompany()
@Controller("companies/:companyId/marvee/categories")
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Get()
  findAll(@Param("companyId", ParseIntPipe) companyId: number) {
    return this.categoriesService.findAll(companyId);
  }
}

