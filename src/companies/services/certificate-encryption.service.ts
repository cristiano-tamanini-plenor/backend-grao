import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as crypto from "crypto";

@Injectable()
export class CertificateEncryptionService {
  private readonly algorithm = "aes-256-cbc";
  private secretKey: string | null = null;

  constructor(private readonly configService: ConfigService) {}

  /**
   * Obtém e valida a chave secreta (lazy loading)
   */
  private getSecretKey(): string {
    if (!this.secretKey) {
      this.secretKey = this.configService.get<string>("SECRET_KEY_CERTIFICATE");

      if (!this.secretKey) {
        throw new Error(
          "SECRET_KEY_CERTIFICATE não configurada no arquivo .env"
        );
      }

      // Garantir que a chave tenha 32 bytes (256 bits) para AES-256
      if (this.secretKey.length < 32) {
        throw new Error(
          "SECRET_KEY_CERTIFICATE deve ter pelo menos 32 caracteres"
        );
      }
    }

    return this.secretKey;
  }

  /**
   * Criptografa a senha do certificado
   */
  encrypt(password: string): string {
    try {
      const secretKey = this.getSecretKey();
      // Criar um hash da chave secreta para garantir 32 bytes
      const key = crypto.createHash("sha256").update(secretKey).digest();

      // Gerar um IV (Initialization Vector) aleatório
      const iv = crypto.randomBytes(16);

      // Criar o cipher
      const cipher = crypto.createCipheriv(this.algorithm, key, iv);

      // Criptografar a senha
      let encrypted = cipher.update(password, "utf8", "hex");
      encrypted += cipher.final("hex");

      // Retornar IV + senha criptografada (IV é necessário para descriptografar)
      return iv.toString("hex") + ":" + encrypted;
    } catch (error) {
      throw new Error(`Erro ao criptografar senha: ${error.message}`);
    }
  }

  /**
   * Descriptografa a senha do certificado
   */
  decrypt(encryptedPassword: string): string {
    try {
      if (!encryptedPassword) {
        throw new Error("Senha criptografada não fornecida");
      }

      // Separar IV e senha criptografada
      const parts = encryptedPassword.split(":");
      if (parts.length !== 2) {
        throw new Error("Formato de senha criptografada inválido");
      }

      const iv = Buffer.from(parts[0], "hex");
      const encrypted = parts[1];

      const secretKey = this.getSecretKey();
      // Criar um hash da chave secreta para garantir 32 bytes
      const key = crypto.createHash("sha256").update(secretKey).digest();

      // Criar o decipher
      const decipher = crypto.createDecipheriv(this.algorithm, key, iv);

      // Descriptografar a senha
      let decrypted = decipher.update(encrypted, "hex", "utf8");
      decrypted += decipher.final("utf8");

      return decrypted;
    } catch (error) {
      throw new Error(`Erro ao descriptografar senha: ${error.message}`);
    }
  }
}
