import { UserType } from '../../users/entities/user.entity';

export class TokenPayloadDto {
  userId: number;
  email: string;
  type_user?: UserType; // Tipo de usuário para validação de permissões
  iat?: number; // Issued at time
  exp?: number; // Expiration time
  aud?: string; // Audience
  iss?: string; // Issuer
}
