import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';

@Injectable()
export class AsaasEncryptionService {
  private readonly algorithm = 'aes-256-cbc';
  private secretKey: string | null = null;

  constructor(private readonly configService: ConfigService) {}

  /**
   * Obtém e valida a chave secreta (lazy loading)
   */
  private getSecretKey(): string {
    if (!this.secretKey) {
      this.secretKey = this.configService.get<string>('ASAAS_SECRET_KEY');

      if (!this.secretKey) {
        throw new Error(
          'ASAAS_SECRET_KEY não configurada no arquivo .env'
        );
      }

      // Garantir que a chave tenha 32 bytes (256 bits) para AES-256
      if (this.secretKey.length < 32) {
        throw new Error(
          'ASAAS_SECRET_KEY deve ter pelo menos 32 caracteres'
        );
      }
    }

    return this.secretKey;
  }

  /**
   * Criptografa o token do Asaas
   */
  encrypt(token: string): string {
    try {
      const secretKey = this.getSecretKey();
      // Criar um hash da chave secreta para garantir 32 bytes
      const key = crypto.createHash('sha256').update(secretKey).digest();

      // Gerar um IV (Initialization Vector) aleatório
      const iv = crypto.randomBytes(16);

      // Criar o cipher
      const cipher = crypto.createCipheriv(this.algorithm, key, iv);

      // Criptografar o token
      let encrypted = cipher.update(token, 'utf8', 'hex');
      encrypted += cipher.final('hex');

      // Retornar IV + token criptografado (IV é necessário para descriptografar)
      return iv.toString('hex') + ':' + encrypted;
    } catch (error) {
      throw new Error(`Erro ao criptografar token: ${error.message}`);
    }
  }

  /**
   * Descriptografa o token do Asaas
   */
  decrypt(encryptedToken: string): string {
    try {
      if (!encryptedToken) {
        throw new Error('Token criptografado não fornecido');
      }

      // Separar IV e token criptografado
      const parts = encryptedToken.split(':');
      if (parts.length !== 2) {
        throw new Error('Formato de token criptografado inválido');
      }

      const iv = Buffer.from(parts[0], 'hex');
      const encrypted = parts[1];

      const secretKey = this.getSecretKey();
      // Criar um hash da chave secreta para garantir 32 bytes
      const key = crypto.createHash('sha256').update(secretKey).digest();

      // Criar o decipher
      const decipher = crypto.createDecipheriv(this.algorithm, key, iv);

      // Descriptografar o token
      let decrypted = decipher.update(encrypted, 'hex', 'utf8');
      decrypted += decipher.final('utf8');

      return decrypted;
    } catch (error) {
      throw new Error(`Erro ao descriptografar token: ${error.message}`);
    }
  }
}

