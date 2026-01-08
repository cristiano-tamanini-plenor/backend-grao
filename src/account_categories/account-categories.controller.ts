import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  UseGuards,
  HttpCode,
  HttpStatus,
  Res,
} from "@nestjs/common";
import { Response } from "express";
import { AccountCategoriesService } from "./account-categories.service";
import { CreateAccountCategoryDto } from "./dto/create-account-category.dto";
import { UpdateAccountCategoryDto } from "./dto/update-account-category.dto";
import { AuthTokenGuard } from "../auth/guards/auth-token.guard";
import { CompanyAccessGuard } from "../auth/guards/company-access.guard";
import { UseCompany } from "../common/decorators/use-company.decorator";

@UseGuards(AuthTokenGuard, CompanyAccessGuard)
@UseCompany()
@Controller("companies/:companyId/account-categories")
export class AccountCategoriesController {
  constructor(
    private readonly accountCategoriesService: AccountCategoriesService
  ) {}

  @Post()
  create(
    @Param("companyId", ParseIntPipe) companyId: number,
    @Body() createAccountCategoryDto: CreateAccountCategoryDto
  ) {
    return this.accountCategoriesService.create(
      companyId,
      createAccountCategoryDto
    );
  }

  @Get()
  findAll(@Param("companyId", ParseIntPipe) companyId: number) {
    return this.accountCategoriesService.findAll(companyId);
  }

  @Get("export")
  async exportCategories(
    @Param("companyId", ParseIntPipe) companyId: number,
    @Res() res: Response
  ) {
    const exportData =
      await this.accountCategoriesService.exportCategories(companyId);

    res.setHeader("Content-Type", "application/json");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="categories.json"`
    );
    res.json(exportData);
  }

  @Post("import")
  async importCategories(
    @Param("companyId", ParseIntPipe) companyId: number,
    @Body()
    importData: {
      categories: Array<{
        structure: string | null;
        description: string | null;
        status: boolean;
        level: string;
        category_marvee_id: number | null;
        father_structure: string | null;
      }>;
    }
  ) {
    return this.accountCategoriesService.importCategories(
      companyId,
      importData
    );
  }

  @Get(":id")
  findOne(
    @Param("companyId", ParseIntPipe) companyId: number,
    @Param("id", ParseIntPipe) id: number
  ) {
    return this.accountCategoriesService.findOne(companyId, id);
  }

  @Patch(":id")
  update(
    @Param("companyId", ParseIntPipe) companyId: number,
    @Param("id", ParseIntPipe) id: number,
    @Body() updateAccountCategoryDto: UpdateAccountCategoryDto
  ) {
    return this.accountCategoriesService.update(
      companyId,
      id,
      updateAccountCategoryDto
    );
  }

  @Delete(":id")
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Param("companyId", ParseIntPipe) companyId: number,
    @Param("id", ParseIntPipe) id: number
  ): Promise<void> {
    await this.accountCategoriesService.remove(companyId, id);
  }
}
