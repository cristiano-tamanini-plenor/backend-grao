import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { UserCompanyService } from '../../user_company/user-company.service';
import { TokenPayloadDto } from '../dto/token-payload.dto';
import { REQUEST_TOKEN_PAYLOAD_KEY } from '../auth.constants';
import {
  USE_COMPANY_KEY,
} from '../../common/decorators/use-company.decorator';
import { UserType } from '../../users/entities/user.entity';

@Injectable()
export class CompanyAccessGuard implements CanActivate {
  constructor(
    @Inject(forwardRef(() => UserCompanyService))
    private readonly userCompanyService: UserCompanyService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Verificar se o decorator @UseCompany() está presente (tanto no handler quanto na classe)
    const useCompany =
      this.reflector.getAllAndOverride<boolean>(
        USE_COMPANY_KEY,
        [context.getHandler(), context.getClass()],
      ) ?? false;

    // Se não há o decorator @UseCompany(), não precisa validar acesso à empresa
    if (!useCompany) {
      return true;
    }

    const request: Request = context.switchToHttp().getRequest<Request>();
    
    // Extrair companyId da rota (pode estar em params ou body)
    // Suporta tanto camelCase (companyId) quanto snake_case (company_id)
    const companyId =
      request.params?.companyId ||
      request.params?.company_id ||
      request.body?.companyId ||
      request.body?.company_id ||
      request.query?.companyId ||
      request.query?.company_id;

    if (!companyId) {
      throw new ForbiddenException(
        'ID da empresa não fornecido na requisição',
      );
    }

    // O token já deve ter sido processado pelo AuthTokenGuard
    const tokenPayload: TokenPayloadDto = request[REQUEST_TOKEN_PAYLOAD_KEY];

    if (!tokenPayload || !tokenPayload.userId) {
      throw new ForbiddenException('Token inválido ou ausente - userId não encontrado');
    }

    // DEVELOPER tem acesso total a todas as empresas
    if (tokenPayload.type_user === UserType.DEVELOPER) {
      return true;
    }

    const companyIdNumber = parseInt(companyId, 10);
    if (isNaN(companyIdNumber)) {
      throw new ForbiddenException('ID da empresa inválido');
    }

    // Verificar se o usuário tem acesso à empresa
    const hasAccess = await this.userCompanyService.userHasAccessToCompany(
      tokenPayload.userId,
      companyIdNumber,
      tokenPayload.type_user,
    );

    if (!hasAccess) {
      throw new ForbiddenException(
        `Você não tem acesso a esta empresa (userId: ${tokenPayload.userId}, companyId: ${companyIdNumber})`,
      );
    }

    return true;
  }
}

