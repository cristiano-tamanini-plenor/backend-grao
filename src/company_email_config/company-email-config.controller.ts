import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
} from "@nestjs/common";
import { CompanyEmailConfigService } from "./company-email-config.service";
import { CreateEmailConfigDto } from "./dto/create-email-config.dto";
import { UpdateEmailConfigDto } from "./dto/update-email-config.dto";
import { AuthTokenGuard } from "../auth/guards/auth-token.guard";
import { CompanyAccessGuard } from "../auth/guards/company-access.guard";
import { UseCompany } from "../common/decorators/use-company.decorator";

@UseGuards(AuthTokenGuard, CompanyAccessGuard)
@UseCompany()
@Controller("companies/:companyId/email-config")
export class CompanyEmailConfigController {
  constructor(private readonly emailConfigService: CompanyEmailConfigService) {}

  @Post()
  create(
    @Param("companyId", ParseIntPipe) companyId: number,
    @Body() createEmailConfigDto: CreateEmailConfigDto
  ) {
    return this.emailConfigService.create(companyId, createEmailConfigDto);
  }

  @Get()
  findOne(@Param("companyId", ParseIntPipe) companyId: number) {
    return this.emailConfigService.findOne(companyId);
  }

  @Patch()
  update(
    @Param("companyId", ParseIntPipe) companyId: number,
    @Body() updateEmailConfigDto: UpdateEmailConfigDto
  ) {
    return this.emailConfigService.update(companyId, updateEmailConfigDto);
  }

  @Delete()
  remove(@Param("companyId", ParseIntPipe) companyId: number) {
    return this.emailConfigService.remove(companyId);
  }
}
