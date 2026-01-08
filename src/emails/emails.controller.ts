import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  Query,
  UseGuards,
} from "@nestjs/common";
import { EmailsService } from "./emails.service";
import { CreateEmailDto } from "./dto/create-email.dto";
import { UpdateEmailDto } from "./dto/update-email.dto";
import { AuthTokenGuard } from "../auth/guards/auth-token.guard";
import { CompanyAccessGuard } from "../auth/guards/company-access.guard";
import { UseCompany } from "../common/decorators/use-company.decorator";

@UseGuards(AuthTokenGuard, CompanyAccessGuard)
@UseCompany()
@Controller("companies/:companyId/emails")
export class EmailsController {
  constructor(private readonly emailsService: EmailsService) {}

  @Post()
  create(
    @Param("companyId", ParseIntPipe) companyId: number,
    @Body() createEmailDto: CreateEmailDto
  ) {
    return this.emailsService.create(companyId, createEmailDto);
  }

  @Post("sync")
  syncEmails(@Param("companyId", ParseIntPipe) companyId: number) {
    return this.emailsService.syncEmails(companyId);
  }

  @Get()
  findAll(
    @Param("companyId", ParseIntPipe) companyId: number,
    @Query("folder") folder?: string,
    @Query("direction") direction?: string
  ) {
    return this.emailsService.findAll(companyId, folder, direction);
  }

  // Caixa de Entrada (emails recebidos)
  @Get("inbox")
  findInbox(
    @Param("companyId", ParseIntPipe) companyId: number,
    @Query("folder") folder?: string
  ) {
    return this.emailsService.findInbox(companyId, folder);
  }

  // Caixa de Saída (emails enviados)
  @Get("sent")
  findSent(
    @Param("companyId", ParseIntPipe) companyId: number,
    @Query("folder") folder?: string
  ) {
    return this.emailsService.findSent(companyId, folder);
  }

  @Get(":id")
  findOne(
    @Param("companyId", ParseIntPipe) companyId: number,
    @Param("id", ParseIntPipe) id: number
  ) {
    return this.emailsService.findOne(companyId, id);
  }

  @Patch(":id")
  update(
    @Param("companyId", ParseIntPipe) companyId: number,
    @Param("id", ParseIntPipe) id: number,
    @Body() updateEmailDto: UpdateEmailDto
  ) {
    return this.emailsService.update(companyId, id, updateEmailDto);
  }

  @Delete(":id")
  remove(
    @Param("companyId", ParseIntPipe) companyId: number,
    @Param("id", ParseIntPipe) id: number
  ) {
    return this.emailsService.remove(companyId, id);
  }

  @Patch(":id/mark-processed")
  markAsProcessed(
    @Param("companyId", ParseIntPipe) companyId: number,
    @Param("id", ParseIntPipe) id: number
  ) {
    return this.emailsService.markAsProcessed(companyId, id);
  }
}
