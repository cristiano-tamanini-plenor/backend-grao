import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { CustomersService } from "./customers.service";
import { CustomersController } from "./customers.controller";
import { Customers } from "./entities/customer.entity";
import { Analyst } from "../analysts/entities/analyst.entity";

@Module({
  imports: [TypeOrmModule.forFeature([Customers, Analyst])],
  controllers: [CustomersController],
  providers: [CustomersService],
  exports: [CustomersService],
})
export class CustomersModule {}
