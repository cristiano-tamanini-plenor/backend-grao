import { IsString, IsNotEmpty } from 'class-validator';

export class CreateAsaasIntegrationDto {
  @IsString()
  @IsNotEmpty()
  token: string;
}

