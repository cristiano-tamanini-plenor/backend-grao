import {
  IsInt,
  IsNotEmpty,
  IsEnum,
  IsString,
  IsOptional,
  MaxLength,
  ValidateIf,
} from "class-validator";
import { GerencialPlanLineType } from "../entities/gerencial-plan.entity";

export class CreateGerencialPlanDto {
  @IsInt({ message: "O campo sequence deve ser um número inteiro" })
  @IsNotEmpty({ message: "O campo sequence é obrigatório" })
  sequence: number;

  @IsEnum(GerencialPlanLineType, {
    message: `O campo type deve ser um dos seguintes valores: ${Object.values(GerencialPlanLineType).join(", ")}`,
  })
  @IsNotEmpty({ message: "O campo type é obrigatório" })
  type: GerencialPlanLineType;

  @IsInt({ message: "O campo account_category_id deve ser um número inteiro" })
  @IsOptional()
  @ValidateIf((o) => o.type === GerencialPlanLineType.CATEGORY)
  @IsNotEmpty({
    message: "O campo account_category_id é obrigatório quando type é 'category'",
  })
  account_category_id?: number | null;

  @IsString({ message: "O campo description deve ser uma string" })
  @IsOptional()
  @ValidateIf((o) => o.type === GerencialPlanLineType.RESULT)
  @IsNotEmpty({
    message: "O campo description é obrigatório quando type é 'result'",
  })
  @MaxLength(255, {
    message: "O campo description deve ter no máximo 255 caracteres",
  })
  description?: string | null;
}

