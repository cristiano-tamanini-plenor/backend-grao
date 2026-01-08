import { PartialType } from "@nestjs/mapped-types";
import { CreateCustomerDto } from "./create-customer.dto";
import { IsString, IsNotEmpty } from "class-validator";

export class UpdateCustomerDto extends PartialType(CreateCustomerDto) {}

export class UploadAvatarDto {
  @IsString()
  @IsNotEmpty()
  avatar: string;
}
