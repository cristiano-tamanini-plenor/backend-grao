import {
  Injectable,
  BadRequestException,
  NotFoundException,
  Inject,
  forwardRef,
} from "@nestjs/common";
import { CreateCompanyDto } from "./dto/create-company.dto";
import { UpdateCompanyDto } from "./dto/update-company.dto";
import { UploadCertificateDto } from "./dto/upload-certificate.dto";
import { UploadCompanyAvatarDto } from "./dto/upload-company-avatar.dto";
import { UploadAvatarDto } from "../customers/dto/update-customer.dto";
import { InjectRepository } from "@nestjs/typeorm";
import { Company } from "./entities/company.entity";
import { Repository } from "typeorm";
import { writeFileSync, unlinkSync, existsSync, mkdirSync } from "fs";
import * as forge from "node-forge";
import { join } from "path";
import { UserCompanyService } from "../user_company/user-company.service";
import { CertificateEncryptionService } from "./services/certificate-encryption.service";
import { Plan } from "../plans/entities/plan.entity";
import { Customers } from "../customers/entities/customer.entity";
import { CustomersService } from "../customers/customers.service";

@Injectable()
export class CompaniesService {
  private readonly certificatePath = join(
    process.cwd(),
    "public",
    "uploads",
    "companies"
  );
  private readonly maxCertificateSize = 10 * 1024 * 1024; // 10MB para certificados
  private readonly allowedCertificateTypes = [
    "application/x-pkcs12",
    "application/pkcs12",
    "application/x-pkcs12-certificates",
  ];

  constructor(
    @InjectRepository(Company)
    private readonly companiesRepository: Repository<Company>,
    @InjectRepository(Plan)
    private readonly plansRepository: Repository<Plan>,
    @InjectRepository(Customers)
    private readonly customersRepository: Repository<Customers>,
    @Inject(forwardRef(() => UserCompanyService))
    private readonly userCompanyService: UserCompanyService,
    private readonly certificateEncryptionService: CertificateEncryptionService,
    @Inject(forwardRef(() => CustomersService))
    private readonly customersService: CustomersService
  ) {
    // Criar diretório de certificados se não existir
    if (!existsSync(this.certificatePath)) {
      mkdirSync(this.certificatePath, { recursive: true });
    }
  }

  async create(createCompanyDto: CreateCompanyDto, userId: number) {
    try {
      // Verificar se o plano existe
      const plan = await this.plansRepository.findOne({
        where: { id: createCompanyDto.plan_id },
      });

      if (!plan) {
        throw new NotFoundException(
          `Plano com ID ${createCompanyDto.plan_id} não encontrado`
        );
      }

      // Verificar se o customer existe
      const customer = await this.customersRepository.findOne({
        where: { id: createCompanyDto.customer_id },
      });

      if (!customer) {
        throw new NotFoundException(
          `Cliente com ID ${createCompanyDto.customer_id} não encontrado`
        );
      }

      // Verificar se já existe uma empresa com o mesmo client_id (apenas se client_id for fornecido)
      if (createCompanyDto.client_id) {
        const existingCompany = await this.companiesRepository.findOne({
          where: {
            client_id: createCompanyDto.client_id,
          },
        });

        if (existingCompany) {
          throw new BadRequestException(
            `Já existe uma empresa com o Client ID ${createCompanyDto.client_id}`
          );
        }
      }

      // Se avatar foi fornecido, processar e salvar no customer
      if (createCompanyDto.avatar) {
        const uploadAvatarDto: UploadAvatarDto = {
          avatar: createCompanyDto.avatar,
        };
        await this.customersService.uploadAvatar(
          uploadAvatarDto,
          createCompanyDto.customer_id
        );
      }

      // Remover avatar do DTO antes de criar a empresa (não deve ser salvo na company)
      const { avatar, ...companyData } = createCompanyDto;

      // Criar a nova empresa
      const company = this.companiesRepository.create({
        ...companyData,
        plan_id: createCompanyDto.plan_id,
        is_active: createCompanyDto.is_active ?? true,
      });
      const savedCompany = await this.companiesRepository.save(company);

      // Associar o usuário criador à empresa (sem enviar email ou gerar senha)
      try {
        const companyId = Array.isArray(savedCompany)
          ? (savedCompany as Company[])[0].id
          : (savedCompany as Company).id;
        await this.userCompanyService.associateUserToCompany(userId, companyId);
      } catch (error) {
        // Log do erro mas não falha a operação
        // A empresa já foi criada, apenas a associação falhou
        console.error("Erro ao associar usuário à empresa:", error);
      }

      return savedCompany;
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(`Erro ao criar empresa: ${error.message}`);
    }
  }

  async findAll() {
    const companies = await this.companiesRepository
      .createQueryBuilder("company")
      .leftJoinAndSelect("company.customer", "customer")
      .orderBy("company.createdAt", "DESC")
      .getMany();

    // Mapear para incluir avatar do customer
    return companies.map((company) => ({
      ...company,
      avatar: company.customer?.avatar || null,
    }));
  }

  async findOne(id: number) {
    try {
      const company = await this.companiesRepository.findOne({
        where: { id },
        relations: ["customer"],
      });

      if (!company) {
        throw new NotFoundException(`Empresa com ID ${id} não encontrada`);
      }

      // Retornar informações do certificado (sem a senha criptografada)
      const response = {
        ...company,
        avatar: company.customer?.avatar || null, // Avatar vem do customer
        certificate_imported: !!company.certificate_path,
        certificate_validity: company.certificate_validity || null,
        certificate_path: company.certificate_path || null,
        // Não retornar a senha criptografada por segurança
        certificate_password: undefined,
      };

      return response;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(`Erro ao buscar empresa: ${error.message}`);
    }
  }

  async update(
    id: number,
    updateCompanyDto: UpdateCompanyDto,
    certificateFile?: Express.Multer.File,
    certificatePassword?: string
  ) {
    try {
      // Verificar se a empresa existe
      const existingCompany = await this.companiesRepository.findOne({
        where: { id },
      });

      if (!existingCompany) {
        throw new NotFoundException(`Empresa com ID ${id} não encontrada`);
      }

      // Se estiver atualizando client_id, verificar duplicidade (apenas se client_id for fornecido e não for null)
      if (updateCompanyDto.client_id) {
        const duplicateCompany = await this.companiesRepository.findOne({
          where: {
            client_id: updateCompanyDto.client_id,
          },
        });

        if (duplicateCompany && duplicateCompany.id !== id) {
          throw new BadRequestException(
            `Já existe uma empresa com o Client ID ${updateCompanyDto.client_id}`
          );
        }
      }

      // Processar certificado se alter_certificate for true
      // FormData pode enviar boolean como string, então verificamos ambos
      const alterCertificateValue = (updateCompanyDto as any).alter_certificate;
      const shouldUpdateCertificate =
        alterCertificateValue === true ||
        alterCertificateValue === "true" ||
        (typeof alterCertificateValue === "string" &&
          alterCertificateValue.toLowerCase() === "true");

      if (shouldUpdateCertificate) {
        if (!certificateFile) {
          throw new BadRequestException(
            "Arquivo de certificado é obrigatório quando alter_certificate é true"
          );
        }
        if (!certificatePassword) {
          throw new BadRequestException(
            "Senha do certificado é obrigatória quando alter_certificate é true"
          );
        }

        // Processar o certificado
        const certificatePath = await this.processCertificate(
          certificateFile,
          id,
          certificatePassword,
          existingCompany.certificate_path
        );

        // Criptografar a senha
        const encryptedPassword =
          this.certificateEncryptionService.encrypt(certificatePassword);

        // Extrair validade do certificado
        const certificateValidity = await this.extractCertificateValidity(
          certificatePath,
          certificatePassword
        );

        // Adicionar dados do certificado ao updateData
        (updateCompanyDto as any).certificate_path = certificatePath;
        (updateCompanyDto as any).certificate_password = encryptedPassword;
        (updateCompanyDto as any).certificate_validity = certificateValidity;
      }

      // Se plan_id está sendo alterado, validar se existe
      if (updateCompanyDto.plan_id !== undefined) {
        const plan = await this.plansRepository.findOne({
          where: { id: updateCompanyDto.plan_id },
        });

        if (!plan) {
          throw new NotFoundException(
            `Plano com ID ${updateCompanyDto.plan_id} não encontrado`
          );
        }
      }

      // Se customer_id está sendo alterado, validar se existe
      if (updateCompanyDto.customer_id !== undefined) {
        const customer = await this.customersRepository.findOne({
          where: { id: updateCompanyDto.customer_id },
        });

        if (!customer) {
          throw new NotFoundException(
            `Cliente com ID ${updateCompanyDto.customer_id} não encontrado`
          );
        }
      }

      // Remover campos que não existem na entity (como alter_certificate)
      const { alter_certificate, ...updateData } = updateCompanyDto as any;

      // Atualizar a empresa
      await this.companiesRepository.update(id, updateData);

      // Buscar a empresa atualizada
      const updatedCompany = await this.companiesRepository.findOne({
        where: { id },
        relations: ["customer"],
      });

      // Retornar informações do certificado (sem a senha criptografada)
      const response = {
        ...updatedCompany,
        avatar: updatedCompany.customer?.avatar || null, // Avatar vem do customer
        certificate_imported: !!updatedCompany.certificate_path,
        certificate_validity: updatedCompany.certificate_validity || null,
        certificate_path: updatedCompany.certificate_path || null,
        certificate_password: undefined,
      };

      return {
        success: true,
        message: "Empresa atualizada com sucesso",
        data: response,
      };
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao atualizar empresa: ${error.message}`
      );
    }
  }

  async remove(id: number) {
    try {
      // Verificar se a empresa existe
      const company = await this.companiesRepository.findOne({
        where: { id },
      });

      if (!company) {
        throw new NotFoundException(`Empresa com ID ${id} não encontrada`);
      }

      // Remover certificado físico se existir
      if (company.certificate_path) {
        this.deleteCertificateFile(company.certificate_path);
      }

      // Remover a empresa do banco
      await this.companiesRepository.delete(id);

      return {
        success: true,
        message: "Empresa removida com sucesso",
        data: {
          id: company.id,
          name: company.name,
        },
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao remover empresa: ${error.message}`
      );
    }
  }

  async uploadAvatar(
    uploadAvatarDto: UploadCompanyAvatarDto,
    companyId: number
  ) {
    try {
      // Buscar a empresa para verificar se existe e obter customer_id
      const company = await this.companiesRepository.findOne({
        where: { id: companyId },
        relations: ["customer"],
      });

      if (!company) {
        throw new NotFoundException(
          `Empresa com ID ${companyId} não encontrada`
        );
      }

      if (!company.customer_id) {
        throw new BadRequestException(
          `Empresa com ID ${companyId} não possui customer associado`
        );
      }

      // Converter UploadCompanyAvatarDto para UploadAvatarDto
      const uploadAvatarDtoForCustomer: UploadAvatarDto = {
        avatar: uploadAvatarDto.avatar,
      };

      // Redirecionar para o serviço de customers
      return this.customersService.uploadAvatar(
        uploadAvatarDtoForCustomer,
        company.customer_id
      );
    } catch (error) {
      if (
        error instanceof BadRequestException ||
        error instanceof NotFoundException
      ) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao fazer upload do avatar: ${error.message}`
      );
    }
  }

  async uploadAvatarFile(file: Express.Multer.File, companyId: number) {
    try {
      // Buscar a empresa para verificar se existe e obter customer_id
      const company = await this.companiesRepository.findOne({
        where: { id: companyId },
      });

      if (!company) {
        throw new NotFoundException(
          `Empresa com ID ${companyId} não encontrada`
        );
      }

      if (!company.customer_id) {
        throw new BadRequestException(
          `Empresa com ID ${companyId} não possui customer associado`
        );
      }

      // Redirecionar para o serviço de customers
      return this.customersService.uploadAvatarFile(file, company.customer_id);
    } catch (error) {
      if (
        error instanceof BadRequestException ||
        error instanceof NotFoundException
      ) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao fazer upload do avatar: ${error.message}`
      );
    }
  }

  /**
   * Upload de certificado digital (.pfx)
   */
  async uploadCertificate(
    file: Express.Multer.File,
    companyId: number,
    certificatePassword: string
  ) {
    try {
      // Buscar a empresa para verificar se existe
      const company = await this.companiesRepository.findOne({
        where: { id: companyId },
      });

      if (!company) {
        throw new BadRequestException(
          `Empresa com ID ${companyId} não encontrada`
        );
      }

      // Validar tipo de arquivo
      if (
        !this.allowedCertificateTypes.includes(file.mimetype) &&
        !file.originalname.toLowerCase().endsWith(".pfx")
      ) {
        throw new BadRequestException(
          "Tipo de arquivo não suportado. Apenas arquivos .pfx são aceitos."
        );
      }

      // Validar tamanho
      if (file.size > this.maxCertificateSize) {
        throw new BadRequestException(
          `Certificado muito grande. Tamanho máximo: ${this.maxCertificateSize / (1024 * 1024)}MB`
        );
      }

      // Validar senha do certificado
      if (!certificatePassword || certificatePassword.trim() === "") {
        throw new BadRequestException("A senha do certificado é obrigatória");
      }

      // Processar o certificado
      const certificatePath = await this.processCertificate(
        file,
        companyId,
        certificatePassword,
        company.certificate_path // certificado antigo para ser removido
      );

      // Criptografar a senha
      const encryptedPassword =
        this.certificateEncryptionService.encrypt(certificatePassword);

      // Extrair validade do certificado
      const certificateValidity = await this.extractCertificateValidity(
        certificatePath,
        certificatePassword
      );

      // Atualizar a empresa com os dados do certificado
      await this.companiesRepository.update(companyId, {
        certificate_path: certificatePath,
        certificate_password: encryptedPassword,
        certificate_validity: certificateValidity,
      });

      // Retornar a empresa atualizada
      const updatedCompany = await this.companiesRepository.findOne({
        where: { id: companyId },
      });

      return {
        success: true,
        message: "Certificado digital atualizado com sucesso",
        data: {
          id: updatedCompany.id,
          name: updatedCompany.name,
          certificate_path: updatedCompany.certificate_path,
          certificate_validity: updatedCompany.certificate_validity,
        },
      };
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao fazer upload do certificado: ${error.message}`
      );
    }
  }

  /**
   * Descriptografa a senha do certificado
   */
  decryptCertificatePassword(encryptedPassword: string): string {
    try {
      return this.certificateEncryptionService.decrypt(encryptedPassword);
    } catch (error) {
      throw new BadRequestException(
        `Erro ao descriptografar senha do certificado: ${error.message}`
      );
    }
  }

  /**
   * Obtém a senha descriptografada do certificado de uma empresa
   */
  async getCompanyCertificatePassword(
    companyId: number
  ): Promise<string | null> {
    try {
      const company = await this.companiesRepository.findOne({
        where: { id: companyId },
        select: ["id", "certificate_password"],
      });

      if (!company) {
        throw new NotFoundException(
          `Empresa com ID ${companyId} não encontrada`
        );
      }

      if (!company.certificate_password) {
        return null;
      }

      return this.decryptCertificatePassword(company.certificate_password);
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao obter senha do certificado: ${error.message}`
      );
    }
  }

  /**
   * Processa o arquivo de certificado e salva no servidor
   */
  private async processCertificate(
    file: Express.Multer.File,
    companyId: number,
    password: string,
    oldCertificatePath?: string
  ): Promise<string> {
    try {
      // Remover certificado antigo se existir
      if (oldCertificatePath) {
        this.deleteCertificateFile(oldCertificatePath);
      }

      // Gerar nome do arquivo
      const timestamp = Date.now();
      const filename = `company-${companyId}-certificate-${timestamp}.pfx`;
      const filepath = join(this.certificatePath, filename);

      // Verificar se o buffer do arquivo existe
      if (!file.buffer) {
        throw new BadRequestException(
          "Arquivo de certificado inválido ou vazio"
        );
      }

      // Verificar se o buffer do arquivo existe
      if (!file.buffer || file.buffer.length === 0) {
        throw new BadRequestException(
          "Arquivo de certificado inválido ou vazio"
        );
      }

      // Salvar arquivo
      writeFileSync(filepath, file.buffer);

      // Verificar se o arquivo foi salvo corretamente
      if (!existsSync(filepath)) {
        throw new BadRequestException(
          "Erro ao salvar arquivo do certificado no servidor"
        );
      }

      // Validar certificado e senha
      await this.validateCertificate(filepath, password);

      // Retornar caminho relativo
      return `/uploads/companies/${filename}`;
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao processar certificado: ${error.message}`
      );
    }
  }

  /**
   * Valida o certificado e a senha
   */
  private async validateCertificate(
    filepath: string,
    password: string
  ): Promise<void> {
    try {
      const fs = await import("fs");
      const p12Buffer = fs.readFileSync(filepath);

      // Converter Buffer do Node.js para ByteStringBuffer do node-forge
      const p12Der = forge.util.createBuffer(p12Buffer.toString("binary"));
      const p12Asn1 = forge.asn1.fromDer(p12Der);

      try {
        const p12 = forge.pkcs12.pkcs12FromAsn1(p12Asn1, password);
        // Se chegou aqui, a senha está correta
      } catch (error) {
        throw new BadRequestException(
          "Certificado inválido ou senha incorreta"
        );
      }
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao validar certificado: ${error.message}`
      );
    }
  }

  /**
   * Extrai a data de validade do certificado
   */
  private async extractCertificateValidity(
    certificatePath: string,
    password: string
  ): Promise<Date> {
    try {
      const fs = await import("fs");

      // Ler o arquivo do certificado
      const fullPath = join(process.cwd(), "public", certificatePath);
      const p12Buffer = fs.readFileSync(fullPath);

      // Converter Buffer do Node.js para ByteStringBuffer do node-forge
      const p12Der = forge.util.createBuffer(p12Buffer.toString("binary"));
      const p12Asn1 = forge.asn1.fromDer(p12Der);

      // Carregar o certificado
      const p12 = forge.pkcs12.pkcs12FromAsn1(p12Asn1, password);

      // Extrair o certificado
      let validity: Date | null = null;

      for (const safeContent of p12.safeContents) {
        for (const safeBag of safeContent.safeBags) {
          if (safeBag.cert) {
            const cert = safeBag.cert;
            validity = cert.validity.notAfter;
            break;
          }
        }
        if (validity) break;
      }

      if (!validity) {
        throw new BadRequestException(
          "Não foi possível extrair a validade do certificado"
        );
      }

      return validity;
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(
        `Erro ao extrair validade do certificado: ${error.message}`
      );
    }
  }

  /**
   * Deleta arquivo de certificado físico
   */
  private deleteCertificateFile(certificatePath: string): void {
    try {
      // Extrair nome do arquivo da URL
      const filename = certificatePath.split("/").pop();
      if (filename) {
        const filepath = join(this.certificatePath, filename);
        if (existsSync(filepath)) {
          unlinkSync(filepath);
        }
      }
    } catch (error) {
      console.warn(`Erro ao deletar certificado: ${error.message}`);
    }
  }
}
