import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';

@Injectable()
export class AsaasApiService {
  constructor(private readonly configService: ConfigService) {}

  /**
   * Cria uma instância do axios configurada para a API do Asaas
   * @param token Token do Asaas (descriptografado)
   * @returns Instância do axios configurada
   */
  createApiInstance(token: string): AxiosInstance {
    const baseURL = this.configService.get<string>('ASSAS_URL');

    if (!baseURL) {
      throw new Error('ASSAS_URL não configurado no .env');
    }

    return axios.create({
      baseURL,
      headers: {
        access_token: token,
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
    });
  }
}

