import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  MaxLength,
} from 'class-validator';

export class CreatePlanDto {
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

  @IsBoolean({ message: 'O campo active deve ser um booleano' })
  @IsOptional()
  active?: boolean;
}

