import { IsDateString, IsNotEmpty, IsOptional, IsString, IsInt } from 'class-validator';
import { Transform } from 'class-transformer';

export class GetFaturamentoDto {
  @IsDateString({}, { message: 'dateStart deve ser uma data válida no formato ISO' })
  @IsNotEmpty({ message: 'dateStart é obrigatório' })
  dateStart: string;

  @IsDateString({}, { message: 'dateEnd deve ser uma data válida no formato ISO' })
  @IsNotEmpty({ message: 'dateEnd é obrigatório' })
  dateEnd: string;

  @IsOptional()
  @Transform(({ value }) => {
    // Se for array, converter para string separada por vírgulas
    if (Array.isArray(value)) {
      return value.join(',');
    }
    // Se for string, retornar como está
    if (typeof value === 'string') {
      return value;
    }
    return value;
  })
  @IsString({ message: 'cost_center_ids deve ser uma string ou array' })
  cost_center_ids?: string;

  // Propriedades opcionais que o frontend pode enviar, mas serão ignoradas pelo service
  @IsOptional()
  @Transform(({ value }) => {
    // Se for array, retornar como está
    if (Array.isArray(value)) {
      return value;
    }
    // Se for string, retornar como está
    if (typeof value === 'string') {
      return value;
    }
    return value;
  })
  // Aceita string ou array de strings (sem validação específica para permitir ambos)
  status?: string | string[];

  @IsOptional()
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return undefined;
    const parsed = parseInt(value, 10);
    return isNaN(parsed) ? undefined : parsed;
  })
  @IsInt()
  page?: number;

  @IsOptional()
  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') return undefined;
    const parsed = parseInt(value, 10);
    return isNaN(parsed) ? undefined : parsed;
  })
  @IsInt()
  pageSize?: number;

  @IsOptional()
  sort?: any; // Aceita qualquer estrutura de sort
}

