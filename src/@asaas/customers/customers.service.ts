import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import axios from 'axios';
import { AsaasApiService } from '../integration/services/asaas-api.service';

@Injectable()
export class CustomersService {
  constructor(private readonly asaasApiService: AsaasApiService) {}

  async findAll(filters: Record<string, any>, token: string) {
    try {
      // Construir query params, removendo valores undefined/null/vazios
      const queryParams: Record<string, string> = {};

      // Parâmetros suportados pela API do Asaas para customers:
      // offset, limit, name, email, cpfCnpj, groupName, externalReference
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          queryParams[key] = String(value);
        }
      });

      // Validar limit máximo (API do Asaas aceita no máximo 100)
      if (queryParams.limit && parseInt(queryParams.limit) > 100) {
        queryParams.limit = '100';
      }

      const asaasApi = this.asaasApiService.createApiInstance(token);
      const response = await asaasApi.get('/customers', {
        params: queryParams,
      });

      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status 
          ? Number(error.response.status) 
          : HttpStatus.INTERNAL_SERVER_ERROR;
        const message = error.response?.data?.message || error.message || 'Erro ao consultar clientes no Asaas';
        
        throw new HttpException(
          {
            message,
            statusCode: status,
            error: error.response?.data || error.message,
          },
          status,
        );
      }

      throw new HttpException(
        {
          message: 'Erro inesperado ao consultar clientes',
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async findOne(customerId: string, token: string) {
    try {
      const asaasApi = this.asaasApiService.createApiInstance(token);
      const response = await asaasApi.get(`/customers/${customerId}`);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status 
          ? Number(error.response.status) 
          : HttpStatus.INTERNAL_SERVER_ERROR;
        const message = error.response?.data?.message || error.message || 'Erro ao consultar cliente no Asaas';
        
        throw new HttpException(
          {
            message,
            statusCode: status,
            error: error.response?.data || error.message,
          },
          status,
        );
      }

      throw new HttpException(
        {
          message: 'Erro inesperado ao consultar cliente',
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}

