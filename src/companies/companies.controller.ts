import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseInterceptors,
  UploadedFile,
  UseGuards,
  ParseIntPipe,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { CompaniesService } from "./companies.service";
import { CreateCompanyDto } from "./dto/create-company.dto";
import { UpdateCompanyDto } from "./dto/update-company.dto";
import { UploadCertificateDto } from "./dto/upload-certificate.dto";
import { UploadCompanyAvatarDto } from "./dto/upload-company-avatar.dto";
import { SkipCompanyAccessGuard } from "../common/decorators/skip-company-access.guard.decorator";
import { AuthTokenGuard } from "../auth/guards/auth-token.guard";
import { CompanyAccessGuard } from "../auth/guards/company-access.guard";
import { UseCompany } from "../common/decorators/use-company.decorator";
import { TokenPayloadParam } from "../auth/params/token-payload.param";
import { TokenPayloadDto } from "../auth/dto/token-payload.dto";
import { PlansService } from "../plans/plans.service";
import { UserType } from "../users/entities/user.entity";

@SkipCompanyAccessGuard()
@Controller("companies")
export class CompaniesController {
  constructor(
    private readonly companiesService: CompaniesService,
    private readonly plansService: PlansService,
  ) {}

  @Post()
  @UseGuards(AuthTokenGuard)
  async create(
    @Body() createCompanyDto: CreateCompanyDto,
    @TokenPayloadParam() tokenPayload: TokenPayloadDto
  ) {
    return this.companiesService.create(createCompanyDto, tokenPayload.userId);
  }

  @Get()
  findAll() {
    return this.companiesService.findAll();
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.companiesService.findOne(+id);
  }

  @Patch(":id")
  @UseInterceptors(FileInterceptor("certificate"))
  update(
    @Param("id") id: string,
    @Body() updateCompanyDto: UpdateCompanyDto,
    @UploadedFile() certificateFile?: Express.Multer.File
  ) {
    // Quando há FormData, o body pode vir como string para campos booleanos
    // Converter alter_certificate para boolean se necessário
    if (updateCompanyDto.alter_certificate !== undefined) {
      if (typeof updateCompanyDto.alter_certificate === 'string') {
        updateCompanyDto.alter_certificate = updateCompanyDto.alter_certificate === 'true';
      }
    }

    // Extrair certificate_password do body se existir
    const certificatePassword = (updateCompanyDto as any).certificate_password;
    
    return this.companiesService.update(
      +id,
      updateCompanyDto,
      certificateFile,
      certificatePassword
    );
  }

  @Delete(":id")
  remove(@Param("id") id: string) {
    return this.companiesService.remove(+id);
  }

  @Patch(":companyId/avatar")
  @UseGuards(AuthTokenGuard, CompanyAccessGuard)
  @UseCompany()
  uploadAvatar(
    @Param("companyId", ParseIntPipe) companyId: number,
    @Body() uploadAvatarDto: UploadCompanyAvatarDto
  ) {
    return this.companiesService.uploadAvatar(uploadAvatarDto, companyId);
  }

  @Post(":companyId/avatar/file")
  @UseGuards(AuthTokenGuard, CompanyAccessGuard)
  @UseCompany()
  @UseInterceptors(FileInterceptor("avatar"))
  uploadAvatarFile(
    @Param("companyId", ParseIntPipe) companyId: number,
    @UploadedFile() file: Express.Multer.File
  ) {
    return this.companiesService.uploadAvatarFile(file, companyId);
  }

  @Post(":id/certificate")
  @UseInterceptors(FileInterceptor("certificate"))
  uploadCertificate(
    @Param("id") id: string,
    @UploadedFile() file: Express.Multer.File,
    @Body() uploadCertificateDto: UploadCertificateDto
  ) {
    return this.companiesService.uploadCertificate(
      file,
      +id,
      uploadCertificateDto.certificate_password
    );
  }

  @Get(":company_id/sidebar")
  @UseGuards(AuthTokenGuard, CompanyAccessGuard)
  @UseCompany()
  async getSidebar(
    @Param("company_id", ParseIntPipe) companyId: number,
    @TokenPayloadParam() tokenPayload: TokenPayloadDto
  ) {
    // Obter o tipo de usuário do token
    // Se não estiver no token, usar GUEST como padrão
    const userType: UserType = tokenPayload.type_user || UserType.GUEST;

    const sidebarData = await this.plansService.getSidebarByCompanyId(
      companyId,
      userType,
    );

    return {
      success: true,
      data: sidebarData,
    };
  }
}
