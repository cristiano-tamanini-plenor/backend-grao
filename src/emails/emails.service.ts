import {
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Email } from "./entities/email.entity";
import { Company } from "../companies/entities/company.entity";
import { CompanyEmailConfig } from "../company_email_config/entities/company-email-config.entity";
import { CreateEmailDto } from "./dto/create-email.dto";
import { UpdateEmailDto } from "./dto/update-email.dto";
import * as imap from "imap-simple";
import { simpleParser } from "mailparser";

@Injectable()
export class EmailsService {
  private readonly logger = new Logger(EmailsService.name);
  constructor(
    @InjectRepository(Email)
    private readonly emailRepository: Repository<Email>,
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
    @InjectRepository(CompanyEmailConfig)
    private readonly emailConfigRepository: Repository<CompanyEmailConfig>
  ) {}

  async create(companyId: number, createEmailDto: CreateEmailDto) {
    // Verificar se a empresa existe
    const company = await this.companyRepository.findOne({
      where: { id: companyId },
    });

    if (!company) {
      throw new NotFoundException("Empresa não encontrada");
    }

    // Verificar se a configuração de email existe e pertence à empresa
    const emailConfig = await this.emailConfigRepository.findOne({
      where: { id: createEmailDto.account_config_id, company_id: companyId },
    });

    if (!emailConfig) {
      throw new NotFoundException(
        "Configuração de email não encontrada para esta empresa"
      );
    }

    const email = this.emailRepository.create({
      ...createEmailDto,
      company_id: companyId,
      received_at: new Date(createEmailDto.received_at),
    });

    return await this.emailRepository.save(email);
  }

  async findAll(companyId: number, folder?: string, direction?: string) {
    const where: any = { company_id: companyId };
    if (folder) {
      where.folder = folder;
    }
    if (direction) {
      where.direction = direction;
    }

    return await this.emailRepository.find({
      where,
      relations: ["accountConfig"],
      order: { received_at: "DESC" },
    });
  }

  async findInbox(companyId: number, folder?: string) {
    const where: any = {
      company_id: companyId,
      direction: "INCOMING",
    };
    if (folder) {
      where.folder = folder;
    }

    return await this.emailRepository.find({
      where,
      relations: ["accountConfig"],
      order: { received_at: "DESC" },
    });
  }

  async findSent(companyId: number, folder?: string) {
    const where: any = {
      company_id: companyId,
      direction: "OUTGOING",
    };
    if (folder) {
      where.folder = folder;
    }

    return await this.emailRepository.find({
      where,
      relations: ["accountConfig"],
      order: { received_at: "DESC" },
    });
  }

  async findOne(companyId: number, id: number) {
    const email = await this.emailRepository.findOne({
      where: { id, company_id: companyId },
      relations: ["accountConfig", "company"],
    });

    if (!email) {
      throw new NotFoundException("Email não encontrado");
    }

    return email;
  }

  async update(companyId: number, id: number, updateEmailDto: UpdateEmailDto) {
    const email = await this.emailRepository.findOne({
      where: { id, company_id: companyId },
    });

    if (!email) {
      throw new NotFoundException("Email não encontrado");
    }

    // Se account_config_id está sendo atualizado, verificar se pertence à empresa
    if (updateEmailDto.account_config_id) {
      const emailConfig = await this.emailConfigRepository.findOne({
        where: {
          id: updateEmailDto.account_config_id,
          company_id: companyId,
        },
      });

      if (!emailConfig) {
        throw new BadRequestException(
          "Configuração de email não encontrada para esta empresa"
        );
      }
    }

    const updateData: any = { ...updateEmailDto };
    if (updateEmailDto.received_at) {
      updateData.received_at = new Date(updateEmailDto.received_at);
    }

    Object.assign(email, updateData);
    return await this.emailRepository.save(email);
  }

  async remove(companyId: number, id: number) {
    const email = await this.emailRepository.findOne({
      where: { id, company_id: companyId },
    });

    if (!email) {
      throw new NotFoundException("Email não encontrado");
    }

    await this.emailRepository.remove(email);
    return {
      success: true,
      message: "Email removido com sucesso",
    };
  }

  async findByRemoteUid(
    companyId: number,
    accountConfigId: number,
    remoteUid: number
  ) {
    return await this.emailRepository.findOne({
      where: {
        company_id: companyId,
        account_config_id: accountConfigId,
        remote_uid: remoteUid,
      },
    });
  }

  async markAsProcessed(companyId: number, id: number) {
    const email = await this.emailRepository.findOne({
      where: { id, company_id: companyId },
    });

    if (!email) {
      throw new NotFoundException("Email não encontrado");
    }

    email.ai_processed = true;
    return await this.emailRepository.save(email);
  }

  /**
   * Converte o endereço do remetente para o formato esperado pela entidade
   */
  private parseFromAddress(parsed: any): { name: string; address: string } {
    if (parsed.from?.value && parsed.from.value.length > 0) {
      const from = parsed.from.value[0];
      return {
        name: from.name || "",
        address: from.address || parsed.from.text || "",
      };
    }
    // Fallback: tentar parsear string
    if (parsed.from?.text) {
      const match = parsed.from.text.match(/^(.+?)\s*<(.+)>$/);
      if (match) {
        return {
          name: match[1].trim(),
          address: match[2].trim(),
        };
      }
      return {
        name: "",
        address: parsed.from.text,
      };
    }
    return {
      name: "",
      address: "",
    };
  }

  /**
   * Converte os endereços dos destinatários para o formato esperado pela entidade
   */
  private parseToAddress(
    parsed: any
  ): Array<{ name: string; address: string }> {
    const toArray = parsed.to?.value || [];
    if (toArray.length > 0) {
      return toArray.map((to: any) => ({
        name: to.name || "",
        address: to.address || "",
      }));
    }
    // Fallback: tentar parsear string
    if (parsed.to?.text) {
      const emails = parsed.to.text.split(",").map((e: string) => e.trim());
      return emails.map((email: string) => {
        const match = email.match(/^(.+?)\s*<(.+)>$/);
        if (match) {
          return {
            name: match[1].trim(),
            address: match[2].trim(),
          };
        }
        return {
          name: "",
          address: email,
        };
      });
    }
    return [];
  }

  /**
   * Gera um snippet (resumo) de até 150 caracteres do texto do email
   */
  private generateSnippet(text: string | undefined): string | null {
    if (!text) return null;
    return text.substring(0, 150).trim();
  }

  async syncEmails(companyId: number) {
    this.logger.log(`🔄 Iniciando sync IMAP para a empresa ${companyId}`);

    // 1. Busca a configuração de e-mail da empresa
    const config = await this.emailConfigRepository.findOne({
      where: { company_id: companyId, is_active: true } as any,
    });

    if (!config) {
      this.logger.warn(
        `❌ Empresa ${companyId} não tem configuração de e-mail ativa.`
      );
      return {
        success: false,
        message: "Configuração não encontrada ou inativa.",
      };
    }

    this.logger.log(
      `✅ Configuração encontrada: ID ${config.id}, Host: ${config.imap_host}, Port: ${config.imap_port || 993}, User: ${config.smtp_user}`
    );

    // 2. Descobre o último UID salvo para esta conta específica
    const lastEmail = await this.emailRepository.findOne({
      where: {
        company_id: companyId,
        account_config_id: config.id,
      } as any,
      order: { remote_uid: "DESC" },
      select: ["remote_uid"], // Traz só o UID para ser leve
    });

    const lastUid = lastEmail ? lastEmail.remote_uid : 0;
    this.logger.log(`🔎 Último Remote UID no banco: ${lastUid}`);

    // 3. Configura e Conecta no IMAP
    const imapConfig: imap.ImapSimpleOptions = {
      imap: {
        user: config.smtp_user, // Usando seus nomes de campo da entity Config
        password: config.smtp_password,
        host: config.imap_host,
        port: config.imap_port || 993,
        tls: true,
        authTimeout: 10000,
        tlsOptions: { rejectUnauthorized: false },
      },
    };

    this.logger.log(
      `🔌 Conectando ao IMAP: ${config.imap_host}:${config.imap_port || 993} (usuário: ${config.smtp_user})`
    );

    let connection: imap.ImapSimple;

    try {
      connection = await imap.connect(imapConfig);
      this.logger.log(`✅ Conexão IMAP estabelecida com sucesso`);

      await connection.openBox("INBOX");
      this.logger.log(`📂 Caixa de entrada (INBOX) aberta`);

      // 4. Busca apenas e-mails novos (UID maior que o último)
      const searchCriteria = [["UID", `${lastUid + 1}:*`]];
      const fetchOptions = {
        bodies: ["HEADER", "TEXT", ""],
        markSeen: false,
        struct: true,
      };

      this.logger.log(`🔍 Buscando emails com UID > ${lastUid}...`);

      const messages = await connection.search(searchCriteria, fetchOptions);

      this.logger.log(
        `📊 Encontrados ${messages.length} email(s) no servidor IMAP`
      );

      if (messages.length === 0) {
        this.logger.log(`ℹ️ Nenhum e-mail novo para sincronizar`);
        return { success: true, count: 0, message: "Nenhum e-mail novo." };
      }

      this.logger.log(`📥 Processando ${messages.length} novo(s) e-mail(s)...`);
      let savedCount = 0;
      let skippedCount = 0;
      let errorCount = 0;

      // 5. Processa e Salva
      for (const item of messages) {
        try {
          const uid = item.attributes.uid;
          this.logger.log(`📧 Processando email UID: ${uid}`);

          // Verifica duplicação (segurança extra)
          const exists = await this.findByRemoteUid(companyId, config.id, uid);
          if (exists) {
            this.logger.warn(
              `⚠️ Email UID ${uid} já existe no banco, pulando...`
            );
            skippedCount++;
            continue;
          }

          const allPart = item.parts.find((part) => part.which === "");
          const idHeader = "Imap-Id: " + uid + "\r\n";
          const parsed = await simpleParser(idHeader + allPart.body);

          this.logger.log(
            `📝 Email UID ${uid} parseado - Assunto: "${parsed.subject || "(sem assunto)"}", De: ${parsed.from?.text || "desconhecido"}`
          );

          // Cria a entidade usando o formato correto
          const newEmail = this.emailRepository.create({
            company_id: companyId,
            account_config_id: config.id,
            remote_uid: uid,
            message_id:
              parsed.messageId || parsed.headers?.get("message-id") || null,
            direction: "INCOMING",
            folder: "INBOX",
            subject: parsed.subject || null,
            snippet: this.generateSnippet(parsed.text),
            body_text: parsed.text || null,
            body_html: parsed.html || parsed.textAsHtml || null,
            from_address: this.parseFromAddress(parsed),
            to_address: this.parseToAddress(parsed),
            received_at: parsed.date || new Date(),
            has_attachments:
              parsed.attachments && parsed.attachments.length > 0,
            ai_processed: false,
            task_id: null,
          } as any);

          const savedEmail = (await this.emailRepository.save(
            newEmail
          )) as unknown as Email;
          savedCount++;
          this.logger.log(
            `✅ Email UID ${uid} salvo com sucesso (ID: ${savedEmail.id})`
          );
        } catch (error) {
          errorCount++;
          this.logger.error(
            `❌ Erro ao salvar email UID ${item.attributes.uid}: ${error.message}`,
            error.stack
          );
        }
      }

      this.logger.log(
        `🎉 Sincronização concluída: ${savedCount} salvo(s), ${skippedCount} pulado(s), ${errorCount} erro(s)`
      );

      return { success: true, count: savedCount };
    } catch (error) {
      this.logger.error(
        `❌ Erro de conexão IMAP: ${error.message}`,
        error.stack
      );
      throw new BadRequestException(`Erro ao sincronizar: ${error.message}`);
    } finally {
      if (connection) {
        this.logger.log(`🔌 Fechando conexão IMAP...`);
        connection.end();
        this.logger.log(`✅ Conexão IMAP fechada`);
      }
    }
  }
}
