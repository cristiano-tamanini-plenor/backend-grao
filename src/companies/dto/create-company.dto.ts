import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsEmail,
  Matches,
  IsInt,
} from "class-validator";

export class CreateCompanyDto {
  @IsString()
  @IsNotEmpty({ message: "O nome da empresa é obrigatório" })
  name: string;

  @IsString()
  @IsOptional()
  system_nickname?: string;

  @IsString()
  @IsOptional()
  cnpj?: string;

  @IsString()
  @IsOptional()
  legal_representative?: string;

  @IsString()
  @IsEmail({}, { message: "O e-mail do responsável legal deve ser válido" })
  @IsOptional()
  legal_email?: string;

  @IsString()
  @IsOptional()
  @Matches(/^\+?[1-9]\d{10,14}$/, {
    message: "O telefone deve estar no formato E.164 (ex: +5547999999999)",
  })
  legal_phone?: string;

  @IsString()
  @IsOptional()
  client_id?: string;

  @IsString()
  @IsOptional()
  client_secret?: string;

  @IsString()
  @IsOptional()
  avatar?: string;

  @IsString()
  @IsOptional()
  marvee_guid?: string;

  @IsBoolean()
  @IsOptional()
  is_active?: boolean;

  @IsInt({ message: "O campo plan_id deve ser um número inteiro" })
  @IsNotEmpty({ message: "O campo plan_id é obrigatório" })
  plan_id: number;

  @IsInt({ message: "O campo customer_id deve ser um número inteiro" })
  @IsNotEmpty({ message: "O campo customer_id é obrigatório" })
  customer_id: number;
}
