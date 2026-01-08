import { IsEmail, IsNotEmpty } from 'class-validator';

export class InviteUserDto {
  @IsEmail({}, { message: 'O email deve ser válido' })
  @IsNotEmpty({ message: 'O email é obrigatório' })
  email: string;
}

