import {
  IsBoolean,
  IsDate,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from "class-validator";

export class CreateCustomerDto {
  @IsString()
  @IsNotEmpty({ message: "O nome do cliente é obrigatório" })
  name: string;

  @IsString()
  @IsNotEmpty({ message: "O nome fantasia do cliente é obrigatório" })
  fantasy_name: string;

  @IsString()
  @IsNotEmpty({ message: "O guid do cliente é obrigatório" })
  guid_marvee: string;

  @IsNumber()
  @IsOptional()
  marvee_id: number;

  @IsDate()
  @IsNotEmpty({ message: "A data inicial é obrigatória" })
  date_initial: Date;

  // Não é obrigatório
  @IsDate()
  @IsOptional()
  date_final: Date;

  // Padrão é true
  @IsBoolean()
  @IsOptional()
  status: boolean;

  @IsNumber()
  @IsNotEmpty({ message: "O id do analista é obrigatório" })
  analyst_id: number;

  @IsNumber()
  @IsOptional()
  fee: number;
}
