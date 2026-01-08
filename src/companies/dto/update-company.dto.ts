import { PartialType } from "@nestjs/mapped-types";
import { CreateCompanyDto } from "./create-company.dto";
import { IsString, IsNotEmpty, IsBoolean, IsOptional, IsInt } from "class-validator";

export class UpdateCompanyDto extends PartialType(CreateCompanyDto) {
  @IsInt({ message: "O campo customer_id deve ser um número inteiro" })
  @IsNotEmpty({ message: "O campo customer_id é obrigatório" })
  customer_id: number;

  @IsBoolean()
  @IsOptional()
  alter_certificate?: boolean;

  @IsString()
  @IsOptional()
  certificate_password?: string;
}

