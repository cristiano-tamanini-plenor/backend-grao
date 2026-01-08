import {
  IsString,
  IsNotEmpty,
  MaxLength,
} from 'class-validator';

export class CreateUserProfileDto {
  @IsString({ message: 'O campo name deve ser uma string' })
  @IsNotEmpty({ message: 'O campo name é obrigatório' })
  @MaxLength(100, {
    message: 'O campo name deve ter no máximo 100 caracteres',
  })
  name: string;
}
