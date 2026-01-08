import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class UploadCompanyAvatarDto {
  @IsString({ message: 'O campo avatar deve ser uma string.' })
  @IsNotEmpty({ message: 'O campo avatar é obrigatório.' })
  readonly avatar: string;
}

export class RemoveCompanyAvatarDto {
  @IsOptional()
  @IsString({ message: 'O campo avatar deve ser uma string ou null.' })
  readonly avatar?: string | null;
}

