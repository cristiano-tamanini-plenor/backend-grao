import { IsOptional, IsInt, IsString, IsEnum, IsBoolean } from 'class-validator';
import { Transform } from 'class-transformer';
import { IconVariant } from '../entities/icon.entity';

export class FilterIconsDto {
  @IsOptional()
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return undefined;
    const parsed = parseInt(value, 10);
    return isNaN(parsed) ? undefined : parsed;
  })
  @IsInt({ message: 'O campo icon_id deve ser um número inteiro' })
  icon_id?: number;

  @IsOptional()
  @IsString({ message: 'O campo name deve ser uma string' })
  name?: string;

  @IsOptional()
  @IsEnum(IconVariant, {
    message: `O campo type deve ser um dos seguintes valores: ${Object.values(IconVariant).join(', ')}`,
  })
  type?: IconVariant;

  @IsOptional()
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return undefined;
    if (value === 'true' || value === true || value === '1') return true;
    if (value === 'false' || value === false || value === '0') return false;
    return undefined;
  })
  @IsBoolean({ message: 'O campo status deve ser um booleano (true/false)' })
  status?: boolean;
}

