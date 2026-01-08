import { IsNotEmpty, IsInt } from "class-validator";

export class UploadFreightImportDto {
  @IsInt()
  @IsNotEmpty({ message: "O ID da empresa é obrigatório" })
  companyId: number;
}
