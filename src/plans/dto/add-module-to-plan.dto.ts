import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  Min,
} from 'class-validator';

export class AddModuleToPlanDto {
  @IsInt({ message: 'O campo moduleId deve ser um número inteiro' })
  @IsNotEmpty({ message: 'O campo moduleId é obrigatório' })
  moduleId: number;

  @IsInt({ message: 'O campo orderIndex deve ser um número inteiro' })
  @Min(0, { message: 'O campo orderIndex deve ser maior ou igual a 0' })
  @IsOptional()
  orderIndex?: number;

  @IsBoolean({ message: 'O campo active deve ser um booleano' })
  @IsOptional()
  active?: boolean;
}

