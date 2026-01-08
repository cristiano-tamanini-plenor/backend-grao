import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsEnum,
  IsBoolean,
  IsInt,
  ValidateIf,
} from 'class-validator';
import { RegisterType } from '../entities/register.entity';

export class CreateCadastroDto {
  @IsString({ message: 'O campo name deve ser uma string' })
  @IsNotEmpty({ message: 'O campo name é obrigatório' })
  name: string;

  @IsString({ message: 'O campo description deve ser uma string' })
  @IsOptional()
  description?: string | null;

  @IsString({ message: 'O campo code deve ser uma string' })
  @IsNotEmpty({ message: 'O campo code é obrigatório' })
  code: string;

  @IsEnum(RegisterType, {
    message: `O campo type deve ser um dos seguintes valores: ${Object.values(RegisterType).join(', ')}`,
  })
  @IsNotEmpty({ message: 'O campo type é obrigatório' })
  type: RegisterType;

  @IsInt({ message: 'O campo icon_id deve ser um número inteiro' })
  @IsOptional()
  @ValidateIf((o) => o.icon_id !== null)
  icon_id?: number | null;

  @IsString({ message: 'O campo icon deve ser uma string' })
  @IsOptional()
  icon?: string | null; // Deprecated: usar icon_id

  @IsString({ message: 'O campo route deve ser uma string' })
  @IsOptional()
  route?: string | null;

  @IsBoolean({ message: 'O campo active deve ser um booleano' })
  @IsOptional()
  active?: boolean;
}

