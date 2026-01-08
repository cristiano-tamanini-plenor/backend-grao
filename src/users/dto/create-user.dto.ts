import {
  IsEnum,
  IsNotEmpty,
  IsString,
  IsEmail,
  MinLength,
  Validate,
  ValidationArguments,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { UserType } from '../entities/user.entity';

// Validador customizado para confirmar senhas
@ValidatorConstraint({ name: 'MatchPasswords', async: false })
export class MatchPasswords implements ValidatorConstraintInterface {
  validate(confirmPassword: string, args: ValidationArguments) {
    const object = args.object as any;
    return object.password === confirmPassword;
  }
}

export class CreateUserDto {
  @IsString({ message: 'O campo nome deve ser uma string.' })
  @IsNotEmpty({ message: 'O campo nome é obrigatório.' })
  @MinLength(10, { message: 'O campo nome deve ter no mínimo 10 caracteres.' })
  readonly name: string;

  @IsEmail({}, { message: 'O campo email deve conter um email válido.' })
  @IsNotEmpty({ message: 'O campo email é obrigatório.' })
  readonly email: string;

  @IsString({ message: 'O campo senha deve ser uma string.' })
  @IsNotEmpty({ message: 'O campo senha é obrigatório.' })
  readonly password: string;

  @IsString({ message: 'O campo confirmação de senha deve ser uma string.' })
  @IsNotEmpty({ message: 'O campo confirmação de senha é obrigatório.' })
  @Validate(MatchPasswords, { message: 'As senhas não coincidem.' })
  readonly confirmPassword: string;

  @IsEnum(UserType, {
    message: `O campo tipo de usuário deve ser um dos seguintes valores: ${Object.values(UserType).join(', ')}`,
  })
  @IsNotEmpty({ message: 'O campo tipo de usuário é obrigatório.' })
  readonly type_user: UserType;
}
