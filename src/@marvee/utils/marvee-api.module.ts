import { Module } from "@nestjs/common";
import { MarveeApiService } from "./marvee-api.service";

@Module({
  providers: [MarveeApiService],
  exports: [MarveeApiService],
})
export class MarveeApiModule {}

