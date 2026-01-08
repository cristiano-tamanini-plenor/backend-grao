import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsInt,
  IsArray,
  MaxLength,
  Matches,
  ArrayMinSize,
  IsEnum,
  ValidateIf,
} from 'class-validator';
import { AllowedRole } from '../entities/module.entity';

export class CreateModuleDto {
  @IsString({ message: 'O campo name deve ser uma string' })
  @IsNotEmpty({ message: 'O campo name é obrigatório' })
  @MaxLength(255, {
    message: 'O campo name deve ter no máximo 255 caracteres',
  })
  name: string;

  @IsString({ message: 'O campo description deve ser uma string' })
  @IsOptional()
  description?: string | null;

  @IsString({ message: 'O campo code deve ser uma string' })
  @IsNotEmpty({ message: 'O campo code é obrigatório' })
  @MaxLength(100, {
    message: 'O campo code deve ter no máximo 100 caracteres',
  })
  @Matches(/^[A-Z0-9_]+$/, {
    message:
      'O campo code deve conter apenas letras maiúsculas, números e underscore',
  })
  code: string;

  @IsInt({ message: 'O campo icon_id deve ser um número inteiro' })
  @IsOptional()
  @ValidateIf((o) => o.icon_id !== null)
  icon_id?: number | null;

  @IsString({ message: 'O campo icon deve ser uma string' })
  @IsOptional()
  @MaxLength(100, {
    message: 'O campo icon deve ter no máximo 100 caracteres',
  })
  icon?: string | null; // Deprecated: usar icon_id

  @IsBoolean({ message: 'O campo active deve ser um booleano' })
  @IsOptional()
  active?: boolean;

  @IsInt({ message: 'O campo parentId deve ser um número inteiro' })
  @IsOptional()
  @ValidateIf((o) => o.parentId !== null)
  parentId?: number | null;

  @IsArray({ message: 'O campo allowedRoles deve ser um array' })
  @ArrayMinSize(1, {
    message: 'O campo allowedRoles deve ter pelo menos 1 role',
  })
  @IsEnum(AllowedRole, {
    each: true,
    message: `Cada role deve ser um dos seguintes valores: ${Object.values(AllowedRole).join(', ')}`,
  })
  allowedRoles: AllowedRole[];
}

