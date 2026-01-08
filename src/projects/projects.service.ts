import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from "@nestjs/common";
import { CreateProjectDto } from "./dto/create-project.dto";
import { UpdateProjectDto } from "./dto/update-project.dto";
import { InjectRepository } from "@nestjs/typeorm";
import { Project } from "./entities/project.entity";
import { Repository } from "typeorm";
import { writeFileSync, unlinkSync, existsSync, mkdirSync } from "fs";
import { join } from "path";

@Injectable()
export class ProjectsService {
  private readonly uploadPath = join(
    process.cwd(),
    "public",
    "uploads",
    "projects"
  );
  private readonly maxSize = 5 * 1024 * 1024; // 5MB
  private readonly allowedTypes = ["image/jpeg", "image/png", "image/gif"];

  constructor(
    @InjectRepository(Project)
    private readonly projectsRepository: Repository<Project>
  ) {
    // Criar diretório se não existir
    if (!existsSync(this.uploadPath)) {
      mkdirSync(this.uploadPath, { recursive: true });
    }
  }

  async create(
    companyId: number,
    createProjectDto: CreateProjectDto,
    logomarca?: Express.Multer.File,
    imagemBanner?: Express.Multer.File
  ) {
    try {
      // Processar logomarca se fornecida
      let logomarcaUrl: string | undefined;
      if (logomarca) {
        logomarcaUrl = await this.processImageFile(
          logomarca,
          "logomarca",
          undefined
        );
      }

      // Processar imagem banner se fornecida
      let imagemBannerUrl: string | undefined;
      if (imagemBanner) {
        imagemBannerUrl = await this.processImageFile(
          imagemBanner,
          "banner",
          undefined
        );
      }

      // Converter strings de data para Date
      const projectData = {
        ...createProjectDto,
        company_id: companyId,
        data_inicial: new Date(createProjectDto.data_inicial),
        data_final: createProjectDto.data_final
          ? new Date(createProjectDto.data_final)
          : null,
        status: createProjectDto.status ?? true,
        logomarca_url: logomarcaUrl,
        imagem_banner_url: imagemBannerUrl,
      };

      // Criar o novo projeto
      const project = this.projectsRepository.create(projectData);
      const savedProject = await this.projectsRepository.save(project);

      return savedProject;
    } catch (error) {
      // Se houver erro e já salvamos as imagens, remover
      if (logomarca) {
        // Limpar se necessário
      }
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(`Erro ao criar projeto: ${error.message}`);
    }
  }

  async findAll(companyId: number) {
    return this.projectsRepository.find({
      where: { company_id: companyId },
      order: { createdAt: "DESC" },
    });
  }

  async findOne(companyId: number, id: number) {
    try {
      const project = await this.projectsRepository.findOne({
        where: { id, company_id: companyId },
      });

      if (!project) {
        throw new NotFoundException(
          `Projeto com ID ${id} não encontrado para esta empresa`
        );
      }

      return project;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(`Erro ao buscar projeto: ${error.message}`);
    }
  }

  async update(
    companyId: number,
    id: number,
    updateProjectDto: UpdateProjectDto,
    logomarca?: Express.Multer.File,
    imagemBanner?: Express.Multer.File
  ) {
    try {
      // Verificar se o projeto existe e pertence à empresa
      const existingProject = await this.projectsRepository.findOne({
        where: { id, company_id: companyId },
      });

      if (!existingProject) {
        throw new NotFoundException(
          `Projeto com ID ${id} não encontrado para esta empresa`
        );
      }

      // Processar logomarca se fornecida
      let logomarcaUrl: string | undefined;
      if (logomarca) {
        logomarcaUrl = await this.processImageFile(
          logomarca,
          "logomarca",
          existingProject.logomarca_url
        );
      }

      // Processar imagem banner se fornecida
      let imagemBannerUrl: string | undefined;
      if (imagemBanner) {
        imagemBannerUrl = await this.processImageFile(
          imagemBanner,
          "banner",
          existingProject.imagem_banner_url
        );
      }

      // Preparar dados para atualização
      const updateData: any = { ...updateProjectDto };

      // Converter strings de data para Date se fornecidas
      if (updateProjectDto.data_inicial) {
        updateData.data_inicial = new Date(updateProjectDto.data_inicial);
      }
      if (updateProjectDto.data_final !== undefined) {
        updateData.data_final = updateProjectDto.data_final
          ? new Date(updateProjectDto.data_final)
          : null;
      }

      // Atualizar URLs das imagens se fornecidas
      if (logomarcaUrl !== undefined) {
        updateData.logomarca_url = logomarcaUrl;
      }
      if (imagemBannerUrl !== undefined) {
        updateData.imagem_banner_url = imagemBannerUrl;
      }

      // Atualizar o projeto
      await this.projectsRepository.update(id, updateData);

      // Buscar o projeto atualizado
      const updatedProject = await this.projectsRepository.findOne({
        where: { id },
      });

      return {
        success: true,
        message: "Projeto atualizado com sucesso",
        data: updatedProject,
      };
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao atualizar projeto: ${error.message}`
      );
    }
  }

  async remove(companyId: number, id: number) {
    try {
      // Verificar se o projeto existe e pertence à empresa
      const project = await this.projectsRepository.findOne({
        where: { id, company_id: companyId },
      });

      if (!project) {
        throw new NotFoundException(
          `Projeto com ID ${id} não encontrado para esta empresa`
        );
      }

      // Remover arquivos de imagem se existirem
      if (project.logomarca_url) {
        this.deleteImageFile(project.logomarca_url);
      }
      if (project.imagem_banner_url) {
        this.deleteImageFile(project.imagem_banner_url);
      }

      // Remover o projeto
      await this.projectsRepository.remove(project);

      return {
        success: true,
        message: "Projeto removido com sucesso",
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(`Erro ao remover projeto: ${error.message}`);
    }
  }

  /**
   * Processa o arquivo de imagem enviado via FormData
   */
  private async processImageFile(
    file: Express.Multer.File,
    type: "logomarca" | "banner",
    oldImageUrl?: string
  ): Promise<string> {
    try {
      // Validar tipo de arquivo
      if (!this.allowedTypes.includes(file.mimetype)) {
        throw new BadRequestException(
          `Tipo de arquivo não suportado. Tipos aceitos: ${this.allowedTypes.join(
            ", "
          )}`
        );
      }

      // Validar tamanho
      if (file.size > this.maxSize) {
        throw new BadRequestException(
          `Imagem muito grande. Tamanho máximo: ${this.maxSize / (1024 * 1024)}MB`
        );
      }

      // Remover imagem antiga se existir
      if (oldImageUrl) {
        this.deleteImageFile(oldImageUrl);
      }

      // Gerar nome do arquivo
      const extension = this.getExtensionFromMimeType(file.mimetype);
      const timestamp = Date.now();
      const filename = `project-${type}-${timestamp}.${extension}`;
      const filepath = join(this.uploadPath, filename);

      // Salvar arquivo
      writeFileSync(filepath, file.buffer);

      // Retornar URL pública
      return `/uploads/projects/${filename}`;
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao processar imagem: ${error.message}`
      );
    }
  }

  /**
   * Obtém extensão do arquivo pelo MIME type
   */
  private getExtensionFromMimeType(mimeType: string): string {
    const mimeMap = {
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/gif": "gif",
    };
    return mimeMap[mimeType] || "jpg";
  }

  /**
   * Deleta arquivo de imagem físico
   */
  private deleteImageFile(imageUrl: string): void {
    try {
      // Extrair nome do arquivo da URL
      const filename = imageUrl.split("/").pop();
      if (filename) {
        const filepath = join(this.uploadPath, filename);
        if (existsSync(filepath)) {
          unlinkSync(filepath);
        }
      }
    } catch (error) {
      console.warn(`Erro ao deletar imagem: ${error.message}`);
    }
  }
}

