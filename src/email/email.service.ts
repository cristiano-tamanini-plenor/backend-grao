import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as nodemailer from 'nodemailer';
import { CompanyEmailConfig } from '../company_email_config/entities/company-email-config.entity';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);

  constructor(
    @InjectRepository(CompanyEmailConfig)
    private readonly emailConfigRepository: Repository<CompanyEmailConfig>,
    private readonly configService: ConfigService,
  ) {}

  /**
   * Busca a configuração de email da empresa ou retorna configuração padrão
   */
  private async getEmailConfig(companyId: number) {
    const config = await this.emailConfigRepository.findOne({
      where: { company_id: companyId, is_active: true },
    });

    // Se não houver configuração, usar configuração padrão (Mailpit em desenvolvimento)
    if (!config) {
      const isDevelopment =
        this.configService.get('NODE_ENV') === 'development';

      if (isDevelopment) {
        // Configuração padrão para Mailpit em desenvolvimento
        // Se estiver rodando no Docker, usar 'mailpit', senão 'localhost'
        const isDocker = process.env.BACKEND_DATABASE_HOST === 'postgres';
        return {
          smtp_host: isDocker ? 'mailpit' : 'localhost',
          smtp_port: 1025,
          smtp_user: '',
          smtp_password: '',
          smtp_from_email: 'noreply@tsa.com',
          smtp_from_name: 'TSA Sistema',
        };
      }

      throw new Error(
        `Configuração de email não encontrada para a empresa ${companyId}`,
      );
    }

    return config;
  }

  /**
   * Cria um transporter nodemailer baseado na configuração
   */
  private async createTransporter(companyId: number) {
    const config = await this.getEmailConfig(companyId);

    const transporterOptions: any = {
      host: config.smtp_host,
      port: config.smtp_port,
      secure: config.smtp_port === 465, // true para 465, false para outras portas
    };

    // Se tiver usuário e senha, adicionar autenticação
    if (config.smtp_user && config.smtp_password) {
      transporterOptions.auth = {
        user: config.smtp_user,
        pass: config.smtp_password,
      };
    }

    return nodemailer.createTransport(transporterOptions);
  }

  /**
   * Envia um email de convite para um usuário
   */
  async sendInviteEmail(
    companyId: number,
    toEmail: string,
    userName: string,
    companyName: string,
    temporaryPassword: string | null,
  ) {
    try {
      const config = await this.getEmailConfig(companyId);
      const transporter = await this.createTransporter(companyId);

      const isNewUser = temporaryPassword !== null;

      const subject = isNewUser
        ? `Convite para ${companyName} - Sua senha provisória`
        : `Você foi adicionado à empresa ${companyName}`;

      const htmlContent = isNewUser
        ? this.getNewUserInviteEmailTemplate(
            userName,
            companyName,
            temporaryPassword,
          )
        : this.getExistingUserInviteEmailTemplate(userName, companyName);

      const mailOptions = {
        from: `"${config.smtp_from_name}" <${config.smtp_from_email}>`,
        to: toEmail,
        subject: subject,
        html: htmlContent,
      };

      const info = await transporter.sendMail(mailOptions);
      this.logger.log(`Email de convite enviado: ${info.messageId}`);

      return {
        success: true,
        messageId: info.messageId,
      };
    } catch (error) {
      this.logger.error(`Erro ao enviar email de convite: ${error.message}`);
      throw error;
    }
  }

  /**
   * Template de email para novo usuário
   */
  private getNewUserInviteEmailTemplate(
    userName: string,
    companyName: string,
    temporaryPassword: string,
  ): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #4CAF50; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background-color: #f9f9f9; }
          .password-box { background-color: #fff; border: 2px solid #4CAF50; padding: 15px; margin: 20px 0; text-align: center; font-size: 18px; font-weight: bold; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Bem-vindo à ${companyName}!</h1>
          </div>
          <div class="content">
            <p>Olá <strong>${userName}</strong>,</p>
            <p>Você foi convidado para fazer parte da empresa <strong>${companyName}</strong>.</p>
            <p>Sua conta foi criada e você pode acessar o sistema usando as seguintes credenciais:</p>
            <div class="password-box">
              Senha Provisória: <span style="color: #4CAF50;">${temporaryPassword}</span>
            </div>
            <p><strong>Importante:</strong> Por favor, altere sua senha no primeiro acesso.</p>
            <p>Em breve, implementaremos a funcionalidade de recuperação de senha caso você precise.</p>
          </div>
          <div class="footer">
            <p>Este é um email automático, por favor não responda.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Template de email para usuário existente
   */
  private getExistingUserInviteEmailTemplate(
    userName: string,
    companyName: string,
  ): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #4CAF50; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background-color: #f9f9f9; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Você foi adicionado à ${companyName}!</h1>
          </div>
          <div class="content">
            <p>Olá <strong>${userName}</strong>,</p>
            <p>Você foi adicionado à empresa <strong>${companyName}</strong>.</p>
            <p>Você já pode acessar o sistema com suas credenciais existentes.</p>
          </div>
          <div class="footer">
            <p>Este é um email automático, por favor não responda.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }
}

