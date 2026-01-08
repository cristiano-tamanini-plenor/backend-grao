import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseInterceptors,
  UploadedFiles,
  ParseIntPipe,
  UseGuards,
} from "@nestjs/common";
import { FileFieldsInterceptor } from "@nestjs/platform-express";
import { ProjectsService } from "./projects.service";
import { CreateProjectDto } from "./dto/create-project.dto";
import { UpdateProjectDto } from "./dto/update-project.dto";
import { AuthTokenGuard } from "../auth/guards/auth-token.guard";
import { CompanyAccessGuard } from "../auth/guards/company-access.guard";
import { UseCompany } from "../common/decorators/use-company.decorator";

@UseGuards(AuthTokenGuard, CompanyAccessGuard)
@UseCompany()
@Controller("companies/:companyId/projects")
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Post()
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: "logomarca", maxCount: 1 },
      { name: "imagem_banner", maxCount: 1 },
    ])
  )
  create(
    @Param("companyId", ParseIntPipe) companyId: number,
    @Body() createProjectDto: CreateProjectDto,
    @UploadedFiles()
    files: {
      logomarca?: Express.Multer.File[];
      imagem_banner?: Express.Multer.File[];
    }
  ) {
    return this.projectsService.create(
      companyId,
      createProjectDto,
      files?.logomarca?.[0],
      files?.imagem_banner?.[0]
    );
  }

  @Get()
  findAll(@Param("companyId", ParseIntPipe) companyId: number) {
    return this.projectsService.findAll(companyId);
  }

  @Get(":id")
  findOne(
    @Param("companyId", ParseIntPipe) companyId: number,
    @Param("id", ParseIntPipe) id: number
  ) {
    return this.projectsService.findOne(companyId, id);
  }

  @Patch(":id")
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: "logomarca", maxCount: 1 },
      { name: "imagem_banner", maxCount: 1 },
    ])
  )
  update(
    @Param("companyId", ParseIntPipe) companyId: number,
    @Param("id", ParseIntPipe) id: number,
    @Body() updateProjectDto: UpdateProjectDto,
    @UploadedFiles()
    files: {
      logomarca?: Express.Multer.File[];
      imagem_banner?: Express.Multer.File[];
    }
  ) {
    return this.projectsService.update(
      companyId,
      id,
      updateProjectDto,
      files?.logomarca?.[0],
      files?.imagem_banner?.[0]
    );
  }

  @Delete(":id")
  remove(
    @Param("companyId", ParseIntPipe) companyId: number,
    @Param("id", ParseIntPipe) id: number
  ) {
    return this.projectsService.remove(companyId, id);
  }
}
