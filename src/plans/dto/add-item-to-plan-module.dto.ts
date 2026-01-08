import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsBoolean,
  Min,
} from 'class-validator';

export class AddItemToPlanModuleDto {
  @IsInt({ message: 'O campo cadastroId deve ser um número inteiro' })
  @IsNotEmpty({ message: 'O campo cadastroId é obrigatório' })
  cadastroId: number;

  @IsInt({ message: 'O campo groupId deve ser um número inteiro' })
  @IsOptional()
  groupId?: number | null;

  @IsInt({ message: 'O campo orderIndex deve ser um número inteiro' })
  @Min(0, { message: 'O campo orderIndex deve ser maior ou igual a 0' })
  @IsOptional()
  orderIndex?: number;

  @IsBoolean({ message: 'O campo active deve ser um booleano' })
  @IsOptional()
  active?: boolean;
}

