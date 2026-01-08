import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  Matches,
  ValidateIf,
} from 'class-validator';

export class UpdateProfileDto {
  @IsString({ message: 'O campo nome deve ser uma string.' })
  @IsNotEmpty({ message: 'O campo nome é obrigatório.' })
  @MinLength(2, { message: 'O campo nome deve ter no mínimo 2 caracteres.' })
  @MaxLength(100, {
    message: 'O campo nome deve ter no máximo 100 caracteres.',
  })
  @Matches(/^[a-zA-ZÀ-ÿ\s]+$/, {
    message: 'O nome deve conter apenas letras, espaços e acentos.',
  })
  readonly name: string;

  @IsEmail({}, { message: 'O campo email deve conter um email válido.' })
  @IsNotEmpty({ message: 'O campo email é obrigatório.' })
  @MaxLength(255, { message: 'O email deve ter no máximo 255 caracteres.' })
  readonly email: string;

  @IsOptional()
  @IsString({ message: 'O avatar deve ser uma string.' })
  readonly avatar?: string | null;

  // Campos opcionais para mudança de senha
  // Se qualquer um dos campos de senha for fornecido, todos devem ser fornecidos
  @ValidateIf((o) => o.newPassword || o.confirmPassword)
  @IsNotEmpty({ message: 'A senha atual é obrigatória para alteração de senha.' })
  @IsString({ message: 'A senha atual deve ser uma string.' })
  readonly currentPassword?: string;

  @ValidateIf((o) => o.currentPassword || o.confirmPassword)
  @IsNotEmpty({ message: 'A nova senha é obrigatória para alteração de senha.' })
  @IsString({ message: 'A nova senha deve ser uma string.' })
  @MinLength(8, { message: 'A nova senha deve ter no mínimo 8 caracteres.' })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{}|;:,.<>?])/, {
    message: 'A nova senha deve conter pelo menos 1 letra maiúscula, 1 letra minúscula, 1 número e 1 caractere especial.',
  })
  readonly newPassword?: string;

  @ValidateIf((o) => o.currentPassword || o.newPassword)
  @IsNotEmpty({ message: 'A confirmação de senha é obrigatória para alteração de senha.' })
  @IsString({ message: 'A confirmação de senha deve ser uma string.' })
  readonly confirmPassword?: string;
}

