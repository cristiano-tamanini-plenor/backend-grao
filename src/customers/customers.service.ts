import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from "@nestjs/common";
import { CreateCustomerDto } from "./dto/create-customer.dto";
import { UpdateCustomerDto, UploadAvatarDto } from "./dto/update-customer.dto";
import { InjectRepository } from "@nestjs/typeorm";
import { Customers } from "./entities/customer.entity";
import { Analyst } from "../analysts/entities/analyst.entity";
import { Repository } from "typeorm";
import { writeFileSync, unlinkSync, existsSync, mkdirSync } from "fs";
import { join } from "path";

@Injectable()
export class CustomersService {
  private readonly uploadPath = join(
    process.cwd(),
    "public",
    "uploads",
    "avatars"
  );
  private readonly maxSize = 5 * 1024 * 1024; // 5MB
  private readonly allowedTypes = ["image/jpeg", "image/png", "image/gif"];

  constructor(
    @InjectRepository(Customers)
    private readonly customersRepository: Repository<Customers>,
    @InjectRepository(Analyst)
    private readonly analystRepository: Repository<Analyst>
  ) {
    // Criar diretório se não existir
    if (!existsSync(this.uploadPath)) {
      mkdirSync(this.uploadPath, { recursive: true });
    }
  }

  async create(createCustomerDto: CreateCustomerDto) {
    try {
      // Verificar se já existe um cliente com o mesmo guid_marvee
      const existingCustomer = await this.customersRepository.findOne({
        where: { guid_marvee: createCustomerDto.guid_marvee },
      });

      if (existingCustomer) {
        throw new BadRequestException(
          `Já existe um cliente com o GUID Marvee ${createCustomerDto.guid_marvee}`
        );
      }

      // Verificar se o analista existe
      if (createCustomerDto.analyst_id) {
        const analyst = await this.analystRepository.findOne({
          where: { id: createCustomerDto.analyst_id },
        });

        if (!analyst) {
          throw new NotFoundException(
            `Analista com ID ${createCustomerDto.analyst_id} não encontrado`
          );
        }
      }

      // Criar o novo cliente
      const customer = this.customersRepository.create(createCustomerDto);
      const savedCustomer = await this.customersRepository.save(customer);

      return savedCustomer;
    } catch (error) {
      if (
        error instanceof BadRequestException ||
        error instanceof NotFoundException
      ) {
        throw error;
      }
      throw new BadRequestException(`Erro ao criar cliente: ${error.message}`);
    }
  }

  async uploadAvatar(uploadAvatarDto: UploadAvatarDto, customerId: number) {
    try {
      // Buscar o cliente para verificar se existe
      const customer = await this.customersRepository.findOne({
        where: { id: customerId },
      });

      if (!customer) {
        throw new BadRequestException(
          `Cliente com ID ${customerId} não encontrado`
        );
      }

      // Processar o avatar base64
      const avatarUrl = await this.processAvatar(
        uploadAvatarDto.avatar,
        customerId,
        customer.avatar // avatar antigo para ser removido
      );

      // Atualizar o cliente com a nova URL do avatar
      await this.customersRepository.update(customerId, { avatar: avatarUrl });

      // Retornar o cliente atualizado
      const updatedCustomer = await this.customersRepository.findOne({
        where: { id: customerId },
      });

      return {
        success: true,
        message: "Avatar atualizado com sucesso",
        data: {
          id: updatedCustomer.id,
          name: updatedCustomer.name,
          avatar: updatedCustomer.avatar,
        },
      };
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao fazer upload do avatar: ${error.message}`
      );
    }
  }

  async uploadAvatarFile(file: Express.Multer.File, customerId: number) {
    try {
      // Buscar o cliente para verificar se existe
      const customer = await this.customersRepository.findOne({
        where: { id: customerId },
      });

      if (!customer) {
        throw new BadRequestException(
          `Cliente com ID ${customerId} não encontrado`
        );
      }

      // Processar o arquivo
      const avatarUrl = await this.processAvatarFile(
        file,
        customerId,
        customer.avatar // avatar antigo para ser removido
      );

      // Atualizar o cliente com a nova URL do avatar
      await this.customersRepository.update(customerId, { avatar: avatarUrl });

      // Retornar o cliente atualizado
      const updatedCustomer = await this.customersRepository.findOne({
        where: { id: customerId },
      });

      return {
        success: true,
        message: "Avatar atualizado com sucesso",
        data: {
          id: updatedCustomer.id,
          name: updatedCustomer.name,
          avatar: updatedCustomer.avatar,
        },
      };
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao fazer upload do avatar: ${error.message}`
      );
    }
  }

  /**
   * Processa o avatar base64 e salva como arquivo
   */
  private async processAvatar(
    base64Data: string,
    customerId: number,
    oldAvatarUrl?: string
  ): Promise<string> {
    try {
      // Validar formato base64
      const base64Match = base64Data.match(
        /^data:([A-Za-z-+\/]+);base64,(.+)$/
      );
      if (!base64Match) {
        throw new BadRequestException(
          "Formato de avatar inválido. Deve ser base64."
        );
      }

      const mimeType = base64Match[1];
      const base64Content = base64Match[2];

      // Validar tipo de arquivo
      if (!this.allowedTypes.includes(mimeType)) {
        throw new BadRequestException(
          `Tipo de arquivo não suportado. Tipos aceitos: ${this.allowedTypes.join(", ")}`
        );
      }

      // Converter base64 para buffer
      const buffer = Buffer.from(base64Content, "base64");

      // Validar tamanho
      if (buffer.length > this.maxSize) {
        throw new BadRequestException(
          `Avatar muito grande. Tamanho máximo: ${this.maxSize / (1024 * 1024)}MB`
        );
      }

      // Remover avatar antigo se existir
      if (oldAvatarUrl) {
        this.deleteAvatarFile(oldAvatarUrl);
      }

      // Gerar nome do arquivo
      const extension = this.getExtensionFromMimeType(mimeType);
      const timestamp = Date.now();
      const filename = `customer-${customerId}-avatar-${timestamp}.${extension}`;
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
        `Erro ao processar avatar: ${error.message}`
      );
    }
  }

  /**
   * Processa o arquivo de avatar enviado via FormData
   */
  private async processAvatarFile(
    file: Express.Multer.File,
    customerId: number,
    oldAvatarUrl?: string
  ): Promise<string> {
    try {
      // Validar tipo de arquivo
      if (!this.allowedTypes.includes(file.mimetype)) {
        throw new BadRequestException(
          `Tipo de arquivo não suportado. Tipos aceitos: ${this.allowedTypes.join(", ")}`
        );
      }

      // Validar tamanho
      if (file.size > this.maxSize) {
        throw new BadRequestException(
          `Avatar muito grande. Tamanho máximo: ${this.maxSize / (1024 * 1024)}MB`
        );
      }

      // Remover avatar antigo se existir
      if (oldAvatarUrl) {
        this.deleteAvatarFile(oldAvatarUrl);
      }

      // Gerar nome do arquivo
      const extension = this.getExtensionFromMimeType(file.mimetype);
      const timestamp = Date.now();
      const filename = `customer-${customerId}-avatar-${timestamp}.${extension}`;
      const filepath = join(this.uploadPath, filename);

      // Salvar arquivo
      writeFileSync(filepath, file.buffer);

      // Retornar URL pública
      return `/uploads/avatars/${filename}`;
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao processar avatar: ${error.message}`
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
   * Deleta arquivo de avatar físico
   */
  private deleteAvatarFile(avatarUrl: string): void {
    try {
      // Extrair nome do arquivo da URL
      const filename = avatarUrl.split("/").pop();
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

  async findAll(status?: boolean) {
    const whereClause = status !== undefined ? { status } : {};

    return this.customersRepository.find({
      where: whereClause,
      relations: ["analyst"],
      select: {
        id: true,
        name: true,
        avatar: true,
        fantasy_name: true,
        guid_marvee: true,
        marvee_id: true,
        status: true,
        date_initial: true,
        date_final: true,
        fee: true,
        createdAt: true,
        updatedAt: true,
        analyst: {
          id: true,
        },
      },
    });
  }

  async findOne(id: number) {
    try {
      const customer = await this.customersRepository.findOne({
        where: { id },
        relations: ["analyst"],
        select: {
          id: true,
          name: true,
          avatar: true,
          fantasy_name: true,
          guid_marvee: true,
          marvee_id: true,
          status: true,
          date_initial: true,
          date_final: true,
          analyst_id: true,
          fee: true,
          createdAt: true,
          updatedAt: true,
          analyst: {
            id: true,
            role: true,
            sector: true,
            status: true,
          },
        },
      });

      if (!customer) {
        throw new NotFoundException(`Cliente com ID ${id} não encontrado`);
      }

      return customer;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(`Erro ao buscar cliente: ${error.message}`);
    }
  }

  async update(id: number, updateCustomerDto: UpdateCustomerDto) {
    try {
      // Verificar se o cliente existe
      const existingCustomer = await this.customersRepository.findOne({
        where: { id },
      });

      if (!existingCustomer) {
        throw new NotFoundException(`Cliente com ID ${id} não encontrado`);
      }

      // Verificar se o analista existe (se estiver sendo atualizado)
      if (updateCustomerDto.analyst_id) {
        const analyst = await this.analystRepository.findOne({
          where: { id: updateCustomerDto.analyst_id },
        });

        if (!analyst) {
          throw new NotFoundException(
            `Analista com ID ${updateCustomerDto.analyst_id} não encontrado`
          );
        }
      }

      // Atualizar o cliente
      await this.customersRepository.update(id, updateCustomerDto);

      // Buscar o cliente atualizado
      const updatedCustomer = await this.customersRepository.findOne({
        where: { id },
      });

      return {
        success: true,
        message: "Cliente atualizado com sucesso",
        data: updatedCustomer,
      };
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao atualizar cliente: ${error.message}`
      );
    }
  }

  async remove(id: number) {
    try {
      // Verificar se o cliente existe
      const customer = await this.customersRepository.findOne({
        where: { id },
      });

      if (!customer) {
        throw new NotFoundException(`Cliente com ID ${id} não encontrado`);
      }

      // Remover avatar físico se existir
      if (customer.avatar) {
        this.deleteAvatarFile(customer.avatar);
      }

      // Remover o cliente do banco
      await this.customersRepository.delete(id);

      return {
        success: true,
        message: "Cliente removido com sucesso",
        data: {
          id: customer.id,
          name: customer.name,
        },
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao remover cliente: ${error.message}`
      );
    }
  }

  async findUnassociated() {
    try {
      // Buscar todos os customers que não estão associados a nenhuma company
      const customers = await this.customersRepository
        .createQueryBuilder("customer")
        .leftJoin("companies", "company", "company.customer_id = customer.id")
        .where("company.id IS NULL")
        .select([
          "customer.id",
          "customer.name",
          "customer.fantasy_name",
          "customer.guid_marvee",
          "customer.marvee_id",
          "customer.status",
          "customer.date_initial",
          "customer.date_final",
          "customer.avatar",
          "customer.analyst_id",
          "customer.fee",
          "customer.createdAt",
          "customer.updatedAt",
        ])
        .getMany();

      return customers;
    } catch (error) {
      throw new BadRequestException(
        `Erro ao buscar clientes não associados: ${error.message}`
      );
    }
  }
}
