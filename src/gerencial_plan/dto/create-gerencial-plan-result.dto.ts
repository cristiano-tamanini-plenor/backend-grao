import { IsInt, IsNotEmpty } from "class-validator";

export class CreateGerencialPlanResultDto {
  @IsInt({ message: "O campo account_category_id deve ser um número inteiro" })
  @IsNotEmpty({ message: "O campo account_category_id é obrigatório" })
  account_category_id: number;
}

