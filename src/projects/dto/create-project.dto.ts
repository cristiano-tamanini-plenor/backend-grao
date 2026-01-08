import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsDateString,
} from "class-validator";

export class CreateProjectDto {
  @IsString()
  @IsNotEmpty({ message: "O nome do projeto é obrigatório" })
  nome: string;

  @IsString()
  @IsOptional()
  descricao_detalhada?: string;

  @IsDateString({}, { message: "A data inicial deve ser uma data válida" })
  @IsNotEmpty({ message: "A data inicial é obrigatória" })
  data_inicial: string;

  @IsDateString({}, { message: "A data final deve ser uma data válida" })
  @IsOptional()
  data_final?: string;

  @IsBoolean()
  @IsOptional()
  status?: boolean;

  @IsString()
  @IsOptional()
  centro_custo_id?: string;
}

