import { IsNotEmpty, IsString } from 'class-validator';

export class UpdateVendaDto {
  @IsNotEmpty({ message: 'marvee_sale_id é obrigatório' })
  @IsString({ message: 'marvee_sale_id deve ser uma string' })
  marvee_sale_id: string;

  @IsNotEmpty({ message: 'charge_id é obrigatório' })
  @IsString({ message: 'charge_id deve ser uma string' })
  charge_id: string;
}

