import { Injectable, BadRequestException } from '@nestjs/common';
import { writeFileSync, unlinkSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';

@Injectable()
export class CompanyAvatarService {
  private readonly uploadPath = join(
    process.cwd(),
    'public',
    'uploads',
    'companies',
  );
  private readonly maxSize = 2 * 1024 * 1024; // 2MB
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
    companyId: number,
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

      // Validar tamanho (2MB)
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
      const filename = `${companyId}-avatar-${timestamp}.${extension}`;
      const filepath = join(this.uploadPath, filename);

      // Salvar arquivo
      writeFileSync(filepath, buffer);

      // Retornar URL pública
      return `/uploads/companies/${filename}`;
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
   * Remove avatar da empresa
   */
  async removeAvatar(avatarUrl: string): Promise<void> {
    if (avatarUrl) {
      this.deleteAvatarFile(avatarUrl);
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
      // Pode vir como /uploads/companies/filename ou /uploads/avatars/filename (versão antiga)
      const filename = avatarUrl.split('/').pop();
      if (filename) {
        // Tentar no diretório correto primeiro
        const filepath = join(this.uploadPath, filename);
        if (existsSync(filepath)) {
          unlinkSync(filepath);
        } else {
          // Se não encontrou, tentar no diretório antigo (avatars) para compatibilidade
          const oldPath = join(
            process.cwd(),
            'public',
            'uploads',
            'avatars',
            filename,
          );
          if (existsSync(oldPath)) {
            unlinkSync(oldPath);
          }
        }
      }
    } catch (error) {
      console.warn(`Erro ao deletar avatar: ${error.message}`);
    }
  }
}

