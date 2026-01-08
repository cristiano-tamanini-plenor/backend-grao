import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsInt,
  IsEnum,
  ValidateIf,
  MaxLength,
} from 'class-validator';
import { AccountCategoryLevel, AccountCategoryType } from '../entities/account-category.entity';

export class CreateAccountCategoryDto {
  @IsInt({ message: 'O campo account_category_father_id deve ser um número inteiro' })
  @IsOptional()
  @ValidateIf((o) => o.account_category_father_id !== null)
  account_category_father_id?: number | null;

  @IsString({ message: 'O campo structure deve ser uma string' })
  @IsOptional()
  @MaxLength(255, {
    message: 'O campo structure deve ter no máximo 255 caracteres',
  })
  structure?: string | null;

  @IsString({ message: 'O campo description deve ser uma string' })
  @IsOptional()
  description?: string | null;

  @IsBoolean({ message: 'O campo status deve ser um booleano' })
  @IsOptional()
  status?: boolean;

  @IsEnum(AccountCategoryLevel, {
    message: `O campo level deve ser um dos seguintes valores: ${Object.values(AccountCategoryLevel).join(', ')}`,
  })
  @IsNotEmpty({ message: 'O campo level é obrigatório' })
  level: AccountCategoryLevel;

  @IsEnum(AccountCategoryType, {
    message: `O campo type deve ser um dos seguintes valores: ${Object.values(AccountCategoryType).join(', ')}`,
  })
  @IsOptional()
  type?: AccountCategoryType | null;
}

