import { Module, forwardRef } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { RodoflipService } from "./rodoflip.service";
import { RodoflipController } from "./rodoflip.controller";
import { FreightImport } from "./entities/freight-import.entity";
import { FreightImportItem } from "./entities/freight-import-item.entity";
import { UserCompanyModule } from "../user_company/user-company.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([FreightImport, FreightImportItem]),
    forwardRef(() => UserCompanyModule),
  ],
  controllers: [RodoflipController],
  providers: [RodoflipService],
  exports: [RodoflipService],
})
export class RodoflipModule {}
