import { PartialType } from "@nestjs/mapped-types";
import { CreateGerencialPlanDto } from "./create-gerencial-plan.dto";

export class UpdateGerencialPlanDto extends PartialType(CreateGerencialPlanDto) {}

