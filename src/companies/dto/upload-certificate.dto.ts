import { IsString, IsNotEmpty, IsOptional } from "class-validator";

export class UploadCertificateDto {
  @IsString()
  @IsNotEmpty({ message: "A senha do certificado é obrigatória" })
  certificate_password: string;
}

