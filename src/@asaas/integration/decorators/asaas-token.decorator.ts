import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { ASAAS_TOKEN_KEY } from '../interceptors/asaas-token.interceptor';

export const AsaasTokenParam = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const context = ctx.switchToHttp();
    const request: Request = context.getRequest();
    return request[ASAAS_TOKEN_KEY];
  },
);

