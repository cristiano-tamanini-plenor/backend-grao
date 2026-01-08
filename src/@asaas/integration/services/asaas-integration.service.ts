import {
  Injectable,
  HttpException,
  HttpStatus,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AsaasIntegration } from '../entities/asaas-integration.entity';
import { AsaasEncryptionService } from './asaas-encryption.service';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';

@Injectable()
export class AsaasIntegrationService {
  constructor(
    @InjectRepository(AsaasIntegration)
    private readonly asaasIntegrationRepository: Repository<AsaasIntegration>,
    private readonly encryptionService: AsaasEncryptionService,
    private readonly configService: ConfigService,
  ) {}

  /**
   * Valida o token testando uma chamada à API do Asaas
   */
  async validateToken(token: string): Promise<boolean> {
    try {
      const baseURL = this.configService.get<string>('ASSAS_URL');
      if (!baseURL) {
        throw new Error('ASSAS_URL não configurado no .env');
      }

      const testApi: AxiosInstance = axios.create({
        baseURL,
        headers: {
          access_token: token,
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
      });

      // Testar chamando o endpoint de saldo
      await testApi.get('/finance/balance');
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Salva ou atualiza a integração do Asaas para uma empresa
   */
  async saveIntegration(companyId: number, token: string): Promise<AsaasIntegration> {
    // Validar token antes de salvar
    const isValid = await this.validateToken(token);
    if (!isValid) {
      throw new HttpException(
        {
          message: 'Token inválido. Não foi possível conectar à API do Asaas.',
          statusCode: HttpStatus.BAD_REQUEST,
        },
        HttpStatus.BAD_REQUEST,
      );
    }

    // Criptografar o token
    const encryptedToken = this.encryptionService.encrypt(token);

    // Verificar se já existe integração para esta empresa
    const existingIntegration = await this.asaasIntegrationRepository.findOne({
      where: { company_id: companyId },
    });

    if (existingIntegration) {
      // Atualizar existente
      existingIntegration.encrypted_token = encryptedToken;
      return await this.asaasIntegrationRepository.save(existingIntegration);
    } else {
      // Criar nova
      const integration = this.asaasIntegrationRepository.create({
        company_id: companyId,
        encrypted_token: encryptedToken,
      });
      return await this.asaasIntegrationRepository.save(integration);
    }
  }

  /**
   * Busca e descriptografa o token da integração
   */
  async getDecryptedToken(companyId: number): Promise<string> {
    const integration = await this.asaasIntegrationRepository.findOne({
      where: { company_id: companyId },
    });

    if (!integration) {
      throw new NotFoundException(
        `Integração do Asaas não encontrada para a empresa com ID ${companyId}`,
      );
    }

    try {
      return this.encryptionService.decrypt(integration.encrypted_token);
    } catch (error) {
      throw new HttpException(
        {
          message: 'Erro ao descriptografar token da integração',
          statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Verifica se existe integração para a empresa
   */
  async hasIntegration(companyId: number): Promise<boolean> {
    const integration = await this.asaasIntegrationRepository.findOne({
      where: { company_id: companyId },
    });
    return !!integration;
  }

  /**
   * Remove a integração de uma empresa
   */
  async deleteIntegration(companyId: number): Promise<void> {
    const integration = await this.asaasIntegrationRepository.findOne({
      where: { company_id: companyId },
    });

    if (!integration) {
      throw new NotFoundException(
        `Integração do Asaas não encontrada para a empresa com ID ${companyId}`,
      );
    }

    await this.asaasIntegrationRepository.remove(integration);
  }

  /**
   * Busca a integração sem descriptografar
   */
  async findOne(companyId: number): Promise<AsaasIntegration | null> {
    return await this.asaasIntegrationRepository.findOne({
      where: { company_id: companyId },
    });
  }
}

