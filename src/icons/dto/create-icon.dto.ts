import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsOptional,
  IsBoolean,
  MaxLength,
} from 'class-validator';
import { IconVariant, IconType } from '../entities/icon.entity';

export class CreateIconDto {
  @IsString({ message: 'O campo name deve ser uma string' })
  @IsNotEmpty({ message: 'O campo name é obrigatório' })
  @MaxLength(255, {
    message: 'O campo name deve ter no máximo 255 caracteres',
  })
  name: string;

  @IsEnum(IconVariant, {
    message: `O campo variant deve ser um dos seguintes valores: ${Object.values(IconVariant).join(', ')}`,
  })
  @IsOptional()
  variant?: IconVariant;

  @IsString({ message: 'O campo category deve ser uma string' })
  @IsOptional()
  @MaxLength(255, {
    message: 'O campo category deve ter no máximo 255 caracteres',
  })
  category?: string | null;

  @IsString({ message: 'O campo description deve ser uma string' })
  @IsOptional()
  description?: string | null;

  @IsBoolean({ message: 'O campo active deve ser um booleano' })
  @IsOptional()
  active?: boolean;

  @IsEnum(IconType, {
    message: `O campo type deve ser um dos seguintes valores: ${Object.values(IconType).join(', ')}`,
  })
  @IsOptional()
  type?: IconType;

  @IsString({ message: 'O campo url deve ser uma string' })
  @IsOptional()
  @MaxLength(500, {
    message: 'O campo url deve ter no máximo 500 caracteres',
  })
  url?: string | null;

  @IsString({ message: 'O campo url_dark deve ser uma string' })
  @IsOptional()
  @MaxLength(500, {
    message: 'O campo url_dark deve ter no máximo 500 caracteres',
  })
  url_dark?: string | null;
}

