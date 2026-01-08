import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  IsInt,
  MaxLength,
  Min,
} from 'class-validator';

export class CreatePlanGroupDto {
  @IsString({ message: 'O campo name deve ser uma string' })
  @IsNotEmpty({ message: 'O campo name é obrigatório' })
  @MaxLength(100, { message: 'O campo name deve ter no máximo 100 caracteres' })
  name: string;

  @IsString({ message: 'O campo description deve ser uma string' })
  @IsOptional()
  @MaxLength(500, {
    message: 'O campo description deve ter no máximo 500 caracteres',
  })
  description?: string | null;

  @IsString({ message: 'O campo icon deve ser uma string' })
  @IsOptional()
  icon?: string | null;

  @IsInt({ message: 'O campo orderIndex deve ser um número inteiro' })
  @Min(0, { message: 'O campo orderIndex deve ser maior ou igual a 0' })
  @IsOptional()
  orderIndex?: number;

  @IsBoolean({ message: 'O campo active deve ser um booleano' })
  @IsOptional()
  active?: boolean;
}

