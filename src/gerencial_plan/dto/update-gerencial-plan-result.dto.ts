import { PartialType } from "@nestjs/mapped-types";
import { CreateGerencialPlanResultDto } from "./create-gerencial-plan-result.dto";

export class UpdateGerencialPlanResultDto extends PartialType(
  CreateGerencialPlanResultDto
) {}

