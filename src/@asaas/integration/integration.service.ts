import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { AsaasApiService } from './services/asaas-api.service';
import axios from 'axios';

@Injectable()
export class IntegrationService {
  constructor(private readonly asaasApiService: AsaasApiService) {}

  async getBalance(token: string) {
    try {
      const asaasApi = this.asaasApiService.createApiInstance(token);
      const response = await asaasApi.get('/finance/balance');
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status 
          ? Number(error.response.status) 
          : HttpStatus.INTERNAL_SERVER_ERROR;
        const message = error.response?.data?.message || error.message || 'Erro ao buscar saldo';
        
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
          message: 'Erro inesperado ao buscar saldo',
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}

