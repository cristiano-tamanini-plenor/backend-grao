import {
  IsInt,
  IsNotEmpty,
} from 'class-validator';

export class CreateAccountCategoryMarveeDto {
  @IsInt({ message: 'O campo account_category_id deve ser um número inteiro' })
  @IsNotEmpty({ message: 'O campo account_category_id é obrigatório' })
  account_category_id: number;

  @IsInt({ message: 'O campo marvee_category_id deve ser um número inteiro' })
  @IsNotEmpty({ message: 'O campo marvee_category_id é obrigatório' })
  marvee_category_id: number;
}

