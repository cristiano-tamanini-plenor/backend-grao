import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { UserCompany } from "./entities/user-company.entity";
import { User } from "../users/entities/user.entity";
import { Company } from "../companies/entities/company.entity";
import { InviteUserDto } from "./dto/invite-user.dto";
import { HashingService } from "../auth/hashing/hashing.service";
import { UserType } from "../users/entities/user.entity";
import { EmailService } from "../email/email.service";
import * as crypto from "crypto";

@Injectable()
export class UserCompanyService {
  constructor(
    @InjectRepository(UserCompany)
    private readonly userCompanyRepository: Repository<UserCompany>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
    private readonly hashingService: HashingService,
    private readonly emailService: EmailService
  ) {}

  /**
   * Gera uma senha provisória aleatória
   */
  private generateTemporaryPassword(): string {
    // Gera uma senha de 12 caracteres com letras, números e símbolos
    const length = 12;
    const charset =
      "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";
    const randomBytes = crypto.randomBytes(length);
    let password = "";
    for (let i = 0; i < length; i++) {
      password += charset[randomBytes[i] % charset.length];
    }
    return password;
  }

  /**
   * Extrai o nome do email (parte antes do @)
   */
  private extractNameFromEmail(email: string): string {
    return email.split("@")[0];
  }

  /**
   * Convida um usuário para uma empresa
   * Se o usuário não existir, cria um novo usuário com senha provisória
   */
  async inviteUser(companyId: number, inviteUserDto: InviteUserDto) {
    // Verificar se a empresa existe
    const company = await this.companyRepository.findOne({
      where: { id: companyId },
    });

    if (!company) {
      throw new NotFoundException("Empresa não encontrada");
    }

    // Verificar se o usuário já existe
    let user = await this.userRepository.findOne({
      where: { email: inviteUserDto.email },
    });

    let temporaryPassword: string | null = null;
    let isNewUser = false;

    // Se o usuário não existir, criar um novo
    if (!user) {
      isNewUser = true;
      temporaryPassword = this.generateTemporaryPassword();
      const passwordHash = await this.hashingService.hash(temporaryPassword);
      const name = this.extractNameFromEmail(inviteUserDto.email);

      user = this.userRepository.create({
        email: inviteUserDto.email,
        name: name,
        password: passwordHash,
        type_user: UserType.GUEST,
        status: true,
      });

      user = await this.userRepository.save(user);
    }

    // Verificar se já existe associação
    const existingAssociation = await this.userCompanyRepository.findOne({
      where: {
        user_id: user.id,
        company_id: companyId,
      },
    });

    if (existingAssociation) {
      throw new BadRequestException(
        "Este usuário já está associado a esta empresa"
      );
    }

    // Criar associação
    const userCompany = this.userCompanyRepository.create({
      user_id: user.id,
      company_id: companyId,
    });

    await this.userCompanyRepository.save(userCompany);

    // Enviar email de convite
    try {
      await this.emailService.sendInviteEmail(
        companyId,
        user.email,
        user.name,
        company.name,
        temporaryPassword
      );
    } catch (error) {
      // Log do erro mas não falha a operação
      // O usuário já foi criado e associado, apenas o email falhou
      console.error("Erro ao enviar email de convite:", error);
    }

    return {
      success: true,
      message: isNewUser
        ? "Usuário criado e convidado com sucesso. Email de convite enviado."
        : "Usuário convidado com sucesso. Email de convite enviado.",
      data: {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
        },
        company: {
          id: company.id,
          name: company.name,
        },
      },
    };
  }

  /**
   * Verifica se um usuário tem acesso a uma empresa
   * DEVELOPER tem acesso total a todas as empresas
   */
  async userHasAccessToCompany(
    userId: number,
    companyId: number,
    userType?: UserType
  ): Promise<boolean> {
    // DEVELOPER tem acesso total a todas as empresas
    if (userType === UserType.DEVELOPER) {
      return true;
    }

    const association = await this.userCompanyRepository.findOne({
      where: {
        user_id: userId,
        company_id: companyId,
      },
    });

    return !!association;
  }

  /**
   * Vincula um usuário existente a uma empresa
   * Apenas para usuários já existentes (não cria novo usuário)
   */
  async addUserToCompany(companyId: number, userId: number) {
    // Verificar se a empresa existe
    const company = await this.companyRepository.findOne({
      where: { id: companyId },
    });

    if (!company) {
      throw new NotFoundException("Empresa não encontrada");
    }

    // Verificar se o usuário existe
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException("Usuário não encontrado");
    }

    // Verificar se já existe associação
    const existingAssociation = await this.userCompanyRepository.findOne({
      where: {
        user_id: userId,
        company_id: companyId,
      },
    });

    if (existingAssociation) {
      throw new BadRequestException(
        "Este usuário já está associado a esta empresa"
      );
    }

    // Criar associação
    const userCompany = this.userCompanyRepository.create({
      user_id: userId,
      company_id: companyId,
    });

    await this.userCompanyRepository.save(userCompany);

    return {
      success: true,
      message: "Usuário vinculado à empresa com sucesso",
      data: {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
        },
        company: {
          id: company.id,
          name: company.name,
        },
      },
    };
  }

  /**
   * Lista todas as empresas de um usuário
   * Retorna apenas os campos: id, createdAt, updatedAt, name, system_nickname, cnpj
   */
  async getUserCompanies(userId: number) {
    const associations = await this.userCompanyRepository.find({
      where: { user_id: userId },
      relations: ["company", "company.customer"],
    });

    return associations.map((assoc) => ({
      id: assoc.company.id,
      createdAt: assoc.company.createdAt,
      updatedAt: assoc.company.updatedAt,
      name: assoc.company.name,
      system_nickname: assoc.company.system_nickname,
      avatar_url: assoc.company.customer?.avatar || null,
      cnpj: assoc.company.cnpj,
    }));
  }

  /**
   * Lista todos os usuários de uma empresa
   */
  async getCompanyUsers(companyId: number) {
    const associations = await this.userCompanyRepository.find({
      where: { company_id: companyId },
      relations: ["user"],
    });

    return associations.map((assoc) => ({
      id: assoc.user.id,
      name: assoc.user.name,
      email: assoc.user.email,
      type_user: assoc.user.type_user,
      avatar: assoc.user.avatar,
      createdAt: assoc.createdAt,
    }));
  }

  /**
   * Remove a associação de um usuário com uma empresa
   */
  async removeUserFromCompany(userId: number, companyId: number) {
    const association = await this.userCompanyRepository.findOne({
      where: {
        user_id: userId,
        company_id: companyId,
      },
    });

    if (!association) {
      throw new NotFoundException(
        "Associação entre usuário e empresa não encontrada"
      );
    }

    await this.userCompanyRepository.remove(association);

    return {
      success: true,
      message: "Usuário removido da empresa com sucesso",
    };
  }

  /**
   * Associa um usuário a uma empresa (sem enviar email ou gerar senha)
   * Usado quando o próprio usuário cria a empresa
   */
  async associateUserToCompany(userId: number, companyId: number) {
    // Verificar se já existe associação
    const existingAssociation = await this.userCompanyRepository.findOne({
      where: {
        user_id: userId,
        company_id: companyId,
      },
    });

    if (existingAssociation) {
      // Se já existe, apenas retornar sucesso
      return {
        success: true,
        message: "Usuário já está associado a esta empresa",
      };
    }

    // Criar associação
    const userCompany = this.userCompanyRepository.create({
      user_id: userId,
      company_id: companyId,
    });

    await this.userCompanyRepository.save(userCompany);

    return {
      success: true,
      message: "Usuário associado à empresa com sucesso",
    };
  }
}
