import { Module, forwardRef } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ProjectsService } from "./projects.service";
import { ProjectsController } from "./projects.controller";
import { Project } from "./entities/project.entity";
import { UserCompanyModule } from "../user_company/user-company.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([Project]),
    forwardRef(() => UserCompanyModule),
  ],
  controllers: [ProjectsController],
  providers: [ProjectsService],
  exports: [ProjectsService],
})
export class ProjectsModule {}

