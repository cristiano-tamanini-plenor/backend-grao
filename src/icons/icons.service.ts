import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import { Icon, IconVariant, IconType } from './entities/icon.entity';
import { CreateIconDto } from './dto/create-icon.dto';
import { UpdateIconDto } from './dto/update-icon.dto';
import { FilterIconsDto } from './dto/filter-icons.dto';
import { writeFileSync, unlinkSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';

@Injectable()
export class IconsService {
  private readonly uploadPath = join(
    process.cwd(),
    'public',
    'uploads',
    'icons',
  );
  private readonly maxSize = 1 * 1024 * 1024; // 1MB
  private readonly allowedTypes = ['image/png'];

  constructor(
    @InjectRepository(Icon)
    private readonly iconsRepository: Repository<Icon>,
  ) {
    // Criar diretório se não existir
    if (!existsSync(this.uploadPath)) {
      mkdirSync(this.uploadPath, { recursive: true });
    }
  }

  async create(createIconDto: CreateIconDto): Promise<Icon> {
    try {
      const iconData = {
        ...createIconDto,
        variant: createIconDto.variant ?? IconVariant.Linear,
        active: createIconDto.active ?? true,
        category: createIconDto.category ?? null,
        description: createIconDto.description ?? null,
        type: createIconDto.type ?? IconType.Lib,
        url: createIconDto.url ?? null,
        url_dark: createIconDto.url_dark ?? null,
      };

      const icon = this.iconsRepository.create(iconData);
      return await this.iconsRepository.save(icon);
    } catch (error) {
      throw new BadRequestException(`Erro ao criar ícone: ${error.message}`);
    }
  }

  async createWithFile(
    createIconDto: CreateIconDto,
    file: Express.Multer.File | undefined,
    fileDark: Express.Multer.File | undefined,
  ): Promise<Icon> {
    try {
      // Validar que ambos os arquivos foram fornecidos
      if (!file) {
        throw new BadRequestException('Arquivo do ícone (light) é obrigatório');
      }
      if (!fileDark) {
        throw new BadRequestException('Arquivo do ícone (dark) é obrigatório');
      }

      // Validar arquivos
      this.validateFile(file);
      this.validateFile(fileDark);

      // Processar e salvar arquivos
      const fileUrl = await this.processIconFile(file);
      const fileDarkUrl = await this.processIconFile(fileDark);

      const iconData = {
        ...createIconDto,
        variant: createIconDto.variant ?? IconVariant.Linear,
        active: createIconDto.active ?? true,
        category: createIconDto.category ?? null,
        description: createIconDto.description ?? null,
        type: IconType.Png,
        url: fileUrl,
        url_dark: fileDarkUrl,
      };

      const icon = this.iconsRepository.create(iconData);
      return await this.iconsRepository.save(icon);
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(`Erro ao criar ícone: ${error.message}`);
    }
  }

  async findAll(filters: FilterIconsDto): Promise<Icon[]> {
    try {
      const where: any = {};

      // Filtro por icon_id (id)
      if (filters.icon_id !== undefined && filters.icon_id !== null) {
        where.id = filters.icon_id;
      }

      // Filtro por name (busca parcial - case insensitive)
      if (filters.name !== undefined && filters.name !== null && filters.name.trim() !== '') {
        where.name = ILike(`%${filters.name}%`);
      }

      // Filtro por type (variant)
      if (filters.type !== undefined && filters.type !== null) {
        where.variant = filters.type;
      }

      // Filtro por status (active)
      if (filters.status !== undefined && filters.status !== null) {
        where.active = filters.status;
      }

      return await this.iconsRepository.find({
        where,
        order: { name: 'ASC' },
      });
    } catch (error) {
      throw new BadRequestException(
        `Erro ao listar ícones: ${error.message}`,
      );
    }
  }

  async findOne(id: number): Promise<Icon> {
    try {
      const icon = await this.iconsRepository.findOne({
        where: { id },
      });

      if (!icon) {
        throw new NotFoundException(`Ícone com ID ${id} não encontrado`);
      }

      return icon;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao buscar ícone: ${error.message}`,
      );
    }
  }

  async update(id: number, updateIconDto: UpdateIconDto): Promise<Icon> {
    try {
      const existingIcon = await this.iconsRepository.findOne({
        where: { id },
      });

      if (!existingIcon) {
        throw new NotFoundException(`Ícone com ID ${id} não encontrado`);
      }

      // Se está mudando de PNG para lib, remover os arquivos físicos
      const updateData = { ...updateIconDto };
      if (
        existingIcon.type === IconType.Png &&
        updateIconDto.type === IconType.Lib
      ) {
        if (existingIcon.url) {
          this.deleteIconFile(existingIcon.url);
        }
        if (existingIcon.url_dark) {
          this.deleteIconFile(existingIcon.url_dark);
        }
        updateData.url = null;
        updateData.url_dark = null;
      }

      await this.iconsRepository.update(id, updateData);

      const updatedIcon = await this.iconsRepository.findOne({
        where: { id },
      });

      return updatedIcon;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao atualizar ícone: ${error.message}`,
      );
    }
  }

  async updateWithFile(
    id: number,
    updateIconDto: UpdateIconDto,
    file: Express.Multer.File | undefined,
    fileDark: Express.Multer.File | undefined,
  ): Promise<Icon> {
    try {
      const existingIcon = await this.iconsRepository.findOne({
        where: { id },
      });

      if (!existingIcon) {
        throw new NotFoundException(`Ícone com ID ${id} não encontrado`);
      }

      // Validar que ambos os arquivos foram fornecidos
      if (!file) {
        throw new BadRequestException('Arquivo do ícone (light) é obrigatório');
      }
      if (!fileDark) {
        throw new BadRequestException('Arquivo do ícone (dark) é obrigatório');
      }

      // Validar arquivos
      this.validateFile(file);
      this.validateFile(fileDark);

      // Se já era um ícone PNG, remover os arquivos antigos
      if (existingIcon.type === IconType.Png) {
        if (existingIcon.url) {
          this.deleteIconFile(existingIcon.url);
        }
        if (existingIcon.url_dark) {
          this.deleteIconFile(existingIcon.url_dark);
        }
      }

      // Processar e salvar novos arquivos
      const fileUrl = await this.processIconFile(file);
      const fileDarkUrl = await this.processIconFile(fileDark);

      // Preparar dados para atualização
      const updateData = {
        ...updateIconDto,
        type: IconType.Png,
        url: fileUrl,
        url_dark: fileDarkUrl,
      };

      await this.iconsRepository.update(id, updateData);

      const updatedIcon = await this.iconsRepository.findOne({
        where: { id },
      });

      return updatedIcon;
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao atualizar ícone: ${error.message}`,
      );
    }
  }

  async remove(id: number): Promise<void> {
    try {
      const icon = await this.iconsRepository.findOne({
        where: { id },
      });

      if (!icon) {
        throw new NotFoundException(`Ícone com ID ${id} não encontrado`);
      }

      // Se for um ícone PNG, remover os arquivos físicos
      if (icon.type === IconType.Png) {
        if (icon.url) {
          this.deleteIconFile(icon.url);
        }
        if (icon.url_dark) {
          this.deleteIconFile(icon.url_dark);
        }
      }

      await this.iconsRepository.remove(icon);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao excluir ícone: ${error.message}`,
      );
    }
  }

  /**
   * Valida o arquivo PNG
   */
  private validateFile(file: Express.Multer.File): void {
    if (!file) {
      throw new BadRequestException('Arquivo não fornecido');
    }

    if (!this.allowedTypes.includes(file.mimetype)) {
      throw new BadRequestException(
        `Tipo de arquivo não suportado. Apenas PNG é permitido.`,
      );
    }

    if (file.size > this.maxSize) {
      throw new BadRequestException(
        `Arquivo muito grande. Tamanho máximo: ${this.maxSize / (1024 * 1024)}MB`,
      );
    }
  }

  /**
   * Processa e salva o arquivo PNG do ícone
   */
  private async processIconFile(file: Express.Multer.File): Promise<string> {
    try {
      // Gerar nome único para o arquivo
      const timestamp = Date.now();
      const filename = `icon-${timestamp}-${file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
      const filepath = join(this.uploadPath, filename);

      // Salvar arquivo
      writeFileSync(filepath, file.buffer);

      // Retornar URL pública
      return `/uploads/icons/${filename}`;
    } catch (error) {
      throw new BadRequestException(
        `Erro ao processar arquivo: ${error.message}`,
      );
    }
  }

  /**
   * Deleta arquivo físico do ícone
   */
  private deleteIconFile(iconUrl: string): void {
    try {
      // Extrair nome do arquivo da URL
      const filename = iconUrl.split('/').pop();
      if (filename) {
        const filepath = join(this.uploadPath, filename);
        if (existsSync(filepath)) {
          unlinkSync(filepath);
        }
      }
    } catch (error) {
      console.warn(`Erro ao deletar arquivo do ícone: ${error.message}`);
    }
  }
}

