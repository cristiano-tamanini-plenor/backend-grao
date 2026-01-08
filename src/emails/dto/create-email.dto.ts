import {
  IsString,
  IsNotEmpty,
  IsInt,
  IsOptional,
  IsEnum,
  IsBoolean,
  IsObject,
  IsArray,
  ValidateNested,
  IsDateString,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';
import { EmailDirection } from '../entities/email.entity';

class EmailAddressDto {
  @IsString({ message: 'O nome deve ser uma string' })
  @IsNotEmpty({ message: 'O nome é obrigatório' })
  name: string;

  @IsString({ message: 'O endereço deve ser uma string' })
  @IsNotEmpty({ message: 'O endereço é obrigatório' })
  address: string;
}

export class CreateEmailDto {
  @IsInt({ message: 'account_config_id deve ser um número inteiro' })
  @IsNotEmpty({ message: 'account_config_id é obrigatório' })
  account_config_id: number;

  @IsInt({ message: 'remote_uid deve ser um número inteiro' })
  @IsOptional()
  remote_uid?: number | null;

  @IsString({ message: 'message_id deve ser uma string' })
  @IsOptional()
  @MaxLength(500, { message: 'message_id deve ter no máximo 500 caracteres' })
  message_id?: string | null;

  @IsEnum(EmailDirection, {
    message: 'direction deve ser INCOMING ou OUTGOING',
  })
  @IsNotEmpty({ message: 'direction é obrigatório' })
  direction: EmailDirection;

  @IsString({ message: 'folder deve ser uma string' })
  @IsNotEmpty({ message: 'folder é obrigatório' })
  @MaxLength(255, { message: 'folder deve ter no máximo 255 caracteres' })
  folder: string;

  @IsString({ message: 'subject deve ser uma string' })
  @IsOptional()
  @MaxLength(500, { message: 'subject deve ter no máximo 500 caracteres' })
  subject?: string | null;

  @IsString({ message: 'snippet deve ser uma string' })
  @IsOptional()
  @MaxLength(150, { message: 'snippet deve ter no máximo 150 caracteres' })
  snippet?: string | null;

  @IsString({ message: 'body_text deve ser uma string' })
  @IsOptional()
  body_text?: string | null;

  @IsString({ message: 'body_html deve ser uma string' })
  @IsOptional()
  body_html?: string | null;

  @IsObject({ message: 'from_address deve ser um objeto' })
  @ValidateNested()
  @Type(() => EmailAddressDto)
  @IsNotEmpty({ message: 'from_address é obrigatório' })
  from_address: { name: string; address: string };

  @IsArray({ message: 'to_address deve ser um array' })
  @ValidateNested({ each: true })
  @Type(() => EmailAddressDto)
  @IsNotEmpty({ message: 'to_address é obrigatório' })
  to_address: Array<{ name: string; address: string }>;

  @IsDateString({}, { message: 'received_at deve ser uma data válida' })
  @IsNotEmpty({ message: 'received_at é obrigatório' })
  received_at: string;

  @IsBoolean({ message: 'has_attachments deve ser um booleano' })
  @IsOptional()
  has_attachments?: boolean;

  @IsBoolean({ message: 'ai_processed deve ser um booleano' })
  @IsOptional()
  ai_processed?: boolean;

  @IsInt({ message: 'task_id deve ser um número inteiro' })
  @IsOptional()
  task_id?: number | null;
}

