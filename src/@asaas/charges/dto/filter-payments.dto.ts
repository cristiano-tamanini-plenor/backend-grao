import {
  IsOptional,
  IsInt,
  IsString,
  IsBoolean,
  IsDateString,
} from "class-validator";
import { Transform } from "class-transformer";

export class FilterPaymentsDto {
  @IsOptional()
  @IsString()
  installment?: string;

  @IsOptional()
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === "") return undefined;
    const parsed = parseInt(value, 10);
    return isNaN(parsed) ? undefined : parsed;
  })
  @IsInt()
  offset?: number;

  @IsOptional()
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === "") return undefined;
    const parsed = parseInt(value, 10);
    return isNaN(parsed) ? undefined : parsed;
  })
  @IsInt()
  limit?: number;

  @IsOptional()
  @IsString()
  customer?: string;

  @IsOptional()
  @IsString()
  customerGroupName?: string;

  @IsOptional()
  @IsString()
  billingType?: string;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsString()
  subscription?: string;

  @IsOptional()
  @IsString()
  externalReference?: string;

  @IsOptional()
  @IsDateString()
  paymentDate?: string;

  @IsOptional()
  @IsString()
  invoiceStatus?: string;

  @IsOptional()
  @IsDateString()
  estimatedCreditDate?: string;

  @IsOptional()
  @IsString()
  pixQrCodeId?: string;

  @IsOptional()
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === "") return undefined;
    if (value === "true" || value === true || value === "1") return true;
    if (value === "false" || value === false || value === "0") return false;
    return undefined;
  })
  @IsBoolean()
  anticipated?: boolean;

  @IsOptional()
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === "") return undefined;
    if (value === "true" || value === true || value === "1") return true;
    if (value === "false" || value === false || value === "0") return false;
    return undefined;
  })
  @IsBoolean()
  anticipable?: boolean;

  @IsOptional()
  @IsDateString()
  "dateCreated[ge]"?: string;

  @IsOptional()
  @IsDateString()
  "dateCreated[le]"?: string;

  @IsOptional()
  @IsDateString()
  "paymentDate[ge]"?: string;

  @IsOptional()
  @IsDateString()
  "paymentDate[le]"?: string;

  @IsOptional()
  @IsDateString()
  "estimatedCreditDate[ge]"?: string;

  @IsOptional()
  @IsDateString()
  "estimatedCreditDate[le]"?: string;

  @IsOptional()
  @IsDateString()
  "dueDate[ge]"?: string;

  @IsOptional()
  @IsDateString()
  "dueDate[le]"?: string;

  @IsOptional()
  @IsString()
  user?: string;
}
