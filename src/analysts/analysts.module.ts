import { Module } from "@nestjs/common";
import { AnalystsService } from "./analysts.service";
import { AnalystsController } from "./analysts.controller";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Analyst } from "./entities/analyst.entity";
import { User } from "../users/entities/user.entity";
import { CostCenterModule } from "../@marvee/cost_center/cost-center.module";
import { CustomersModule } from "../customers/customers.module";
import { CustomersModule as MarveeCustomersModule } from "../@marvee/customers/customers.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([Analyst, User]),
    CostCenterModule,
    CustomersModule,
    MarveeCustomersModule,
  ],
  controllers: [AnalystsController],
  providers: [AnalystsService],
})
export class AnalystsModule {}
