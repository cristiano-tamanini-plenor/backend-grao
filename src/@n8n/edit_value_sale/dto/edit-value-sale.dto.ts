import { IsInt, IsNumber, IsNotEmpty } from 'class-validator';

export class EditValueSaleDto {
  @IsInt()
  @IsNotEmpty()
  id_sale: number;

  @IsNumber()
  @IsNotEmpty()
  value: number;
}

