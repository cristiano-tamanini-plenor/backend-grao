import {
  IsBoolean,
  IsDate,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from "class-validator";

export class CreateAnalystDto {
  @IsBoolean()
  @IsOptional()
  status: boolean;

  @IsString()
  @IsNotEmpty({ message: "O cargo do analista é obrigatório" })
  role: string;

  @IsString()
  @IsNotEmpty({ message: "O setor do analista é obrigatório" })
  sector: string;

  @IsDate()
  @IsNotEmpty({ message: "A data de início do analista é obrigatório" })
  start_date: Date;

  @IsDate()
  @IsOptional()
  end_date: Date;

  @IsString()
  @IsOptional()
  description: string;

  @IsNumber()
  @IsOptional()
  user_id: number;

  @IsNumber()
  @IsOptional()
  marvee_cost_center_id: number;
}
