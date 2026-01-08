import {
  Controller,
  Get,
  Post,
  Param,
  Delete,
  UseInterceptors,
  UploadedFile,
  ParseIntPipe,
  UseGuards,
  ParseFilePipe,
  MaxFileSizeValidator,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { RodoflipService } from "./rodoflip.service";
import { AuthTokenGuard } from "../auth/guards/auth-token.guard";
import { CompanyAccessGuard } from "../auth/guards/company-access.guard";
import { UseCompany } from "../common/decorators/use-company.decorator";
import { TokenPayloadParam } from "../auth/params/token-payload.param";
import { TokenPayloadDto } from "../auth/dto/token-payload.dto";

@UseGuards(AuthTokenGuard, CompanyAccessGuard)
@UseCompany()
@Controller("companies/:companyId/rodoflip/freight-imports")
export class RodoflipController {
  constructor(private readonly rodoflipService: RodoflipService) {}

  @Post("upload")
  @UseInterceptors(FileInterceptor("file"))
  uploadCSV(
    @Param("companyId", ParseIntPipe) companyId: number,
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 10 * 1024 * 1024 }), // 10MB
        ],
      })
    )
    file: Express.Multer.File,
    @TokenPayloadParam() tokenPayload: TokenPayloadDto
  ) {
    return this.rodoflipService.uploadAndProcessCSV(
      file,
      companyId,
      tokenPayload
    );
  }

  @Get()
  findAll(@Param("companyId", ParseIntPipe) companyId: number) {
    return this.rodoflipService.findAll(companyId);
  }

  @Get(":id")
  findOne(
    @Param("companyId", ParseIntPipe) companyId: number,
    @Param("id", ParseIntPipe) id: number
  ) {
    return this.rodoflipService.findOne(companyId, id);
  }

  @Post(":id/process-marvee")
  processToMarvee(
    @Param("companyId", ParseIntPipe) companyId: number,
    @Param("id", ParseIntPipe) id: number
  ) {
    return this.rodoflipService.processImportToMarvee(companyId, id);
  }

  @Delete(":id")
  remove(
    @Param("companyId", ParseIntPipe) companyId: number,
    @Param("id", ParseIntPipe) id: number
  ) {
    return this.rodoflipService.delete(companyId, id);
  }
}
