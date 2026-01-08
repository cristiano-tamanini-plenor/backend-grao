import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  NotFoundException,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { Request } from 'express';
import { AsaasIntegrationService } from '../services/asaas-integration.service';

export const ASAAS_TOKEN_KEY = 'asaasToken';

@Injectable()
export class AsaasTokenInterceptor implements NestInterceptor {
  constructor(
    private readonly asaasIntegrationService: AsaasIntegrationService,
  ) {}

  async intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Promise<Observable<any>> {
    const request: Request = context.switchToHttp().getRequest<Request>();

    // Extrair companyId dos parâmetros
    const companyId =
      request.params?.companyId || request.params?.company_id;

    if (companyId) {
      try {
        const token = await this.asaasIntegrationService.getDecryptedToken(
          Number(companyId),
        );
        // Injetar o token no request
        request[ASAAS_TOKEN_KEY] = token;
      } catch (error) {
        if (error instanceof NotFoundException) {
          throw new NotFoundException(
            `Integração do Asaas não configurada para esta empresa. Por favor, configure a integração primeiro.`,
          );
        }
        throw error;
      }
    }

    return next.handle();
  }
}

