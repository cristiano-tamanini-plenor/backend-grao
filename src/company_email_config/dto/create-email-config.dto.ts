import {
  IsString,
  IsNotEmpty,
  IsEmail,
  IsInt,
  Min,
  Max,
  IsBoolean,
  IsOptional,
} from 'class-validator';

export class CreateEmailConfigDto {
  @IsString({ message: 'O host SMTP deve ser uma string' })
  @IsNotEmpty({ message: 'O host SMTP é obrigatório' })
  smtp_host: string;

  @IsInt({ message: 'A porta SMTP deve ser um número inteiro' })
  @Min(1, { message: 'A porta SMTP deve ser maior que 0' })
  @Max(65535, { message: 'A porta SMTP deve ser menor que 65536' })
  smtp_port: number;

  @IsString({ message: 'O usuário SMTP deve ser uma string' })
  @IsNotEmpty({ message: 'O usuário SMTP é obrigatório' })
  smtp_user: string;

  @IsString({ message: 'A senha SMTP deve ser uma string' })
  @IsNotEmpty({ message: 'A senha SMTP é obrigatória' })
  smtp_password: string;

  @IsEmail({}, { message: 'O email remetente deve ser válido' })
  @IsNotEmpty({ message: 'O email remetente é obrigatório' })
  smtp_from_email: string;

  @IsString({ message: 'O nome remetente deve ser uma string' })
  @IsNotEmpty({ message: 'O nome remetente é obrigatório' })
  smtp_from_name: string;

  @IsString({ message: 'O host IMAP deve ser uma string' })
  @IsOptional()
  imap_host?: string | null;

  @IsInt({ message: 'A porta IMAP deve ser um número inteiro' })
  @Min(1, { message: 'A porta IMAP deve ser maior que 0' })
  @Max(65535, { message: 'A porta IMAP deve ser menor que 65536' })
  @IsOptional()
  imap_port?: number | null;

  @IsBoolean({ message: 'is_active deve ser um booleano' })
  @IsOptional()
  is_active?: boolean;
}

