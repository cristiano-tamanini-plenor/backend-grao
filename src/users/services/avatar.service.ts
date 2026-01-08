import { Injectable, BadRequestException } from '@nestjs/common';
import { writeFileSync, unlinkSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';

@Injectable()
export class AvatarService {
  private readonly uploadPath = join(
    process.cwd(),
    'public',
    'uploads',
    'avatars',
  );
  private readonly maxSize = 5 * 1024 * 1024; // 5MB
  private readonly allowedTypes = ['image/jpeg', 'image/png', 'image/gif'];

  constructor() {
    // Criar diretório se não existir
    if (!existsSync(this.uploadPath)) {
      mkdirSync(this.uploadPath, { recursive: true });
    }
  }

  /**
   * Processa o avatar base64 e salva como arquivo
   */
  async processAvatar(
    base64Data: string,
    userId: number,
    oldAvatarUrl?: string,
  ): Promise<string> {
    try {
      // Validar formato base64
      const base64Match = base64Data.match(
        /^data:([A-Za-z-+\/]+);base64,(.+)$/,
      );
      if (!base64Match) {
        throw new BadRequestException(
          'Formato de avatar inválido. Deve ser base64.',
        );
      }

      const mimeType = base64Match[1];
      const base64Content = base64Match[2];

      // Validar tipo de arquivo
      if (!this.allowedTypes.includes(mimeType)) {
        throw new BadRequestException(
          `Tipo de arquivo não suportado. Tipos aceitos: ${this.allowedTypes.join(', ')}`,
        );
      }

      // Converter base64 para buffer
      const buffer = Buffer.from(base64Content, 'base64');

      // Validar tamanho
      if (buffer.length > this.maxSize) {
        throw new BadRequestException(
          `Avatar muito grande. Tamanho máximo: ${this.maxSize / (1024 * 1024)}MB`,
        );
      }

      // Remover avatar antigo se existir
      if (oldAvatarUrl) {
        this.deleteAvatarFile(oldAvatarUrl);
      }

      // Gerar nome do arquivo
      const extension = this.getExtensionFromMimeType(mimeType);
      const timestamp = Date.now();
      const filename = `${userId}-avatar-${timestamp}.${extension}`;
      const filepath = join(this.uploadPath, filename);

      // Salvar arquivo
      writeFileSync(filepath, buffer);

      // Retornar URL pública
      return `/uploads/avatars/${filename}`;
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao processar avatar: ${error.message}`,
      );
    }
  }

  /**
   * Remove avatar do usuário
   */
  async removeAvatar(avatarUrl: string): Promise<void> {
    if (avatarUrl) {
      this.deleteAvatarFile(avatarUrl);
    }
  }

  /**
   * Valida se string é base64 válida
   */
  private isValidBase64(str: string): boolean {
    try {
      return Buffer.from(str, 'base64').toString('base64') === str;
    } catch {
      return false;
    }
  }

  /**
   * Obtém extensão do arquivo pelo MIME type
   */
  private getExtensionFromMimeType(mimeType: string): string {
    const mimeMap = {
      'image/jpeg': 'jpg',
      'image/png': 'png',
      'image/gif': 'gif',
    };
    return mimeMap[mimeType] || 'jpg';
  }

  /**
   * Deleta arquivo de avatar físico
   */
  private deleteAvatarFile(avatarUrl: string): void {
    try {
      // Extrair nome do arquivo da URL
      const filename = avatarUrl.split('/').pop();
      if (filename) {
        const filepath = join(this.uploadPath, filename);
        if (existsSync(filepath)) {
          unlinkSync(filepath);
        }
      }
    } catch (error) {
      console.warn(`Erro ao deletar avatar: ${error.message}`);
    }
  }

  /**
   * Valida dimensões da imagem (implementação futura)
   */
  // private async validateImageDimensions(buffer: Buffer): Promise<boolean> {
  //   // TODO: Implementar validação de dimensões usando sharp ou similar
  //   // Por enquanto retorna true
  //   return true;
  // }
}
