import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IntegrationController } from './integration.controller';
import { IntegrationService } from './integration.service';
import { AsaasIntegrationService } from './services/asaas-integration.service';
import { AsaasEncryptionService } from './services/asaas-encryption.service';
import { AsaasApiService } from './services/asaas-api.service';
import { AsaasTokenInterceptor } from './interceptors/asaas-token.interceptor';
import { AsaasIntegration } from './entities/asaas-integration.entity';
import { UserCompanyModule } from '../../user_company/user-company.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([AsaasIntegration]),
    forwardRef(() => UserCompanyModule), // Necessário para o CompanyAccessGuard
  ],
  controllers: [IntegrationController],
  providers: [
    IntegrationService,
    AsaasIntegrationService,
    AsaasEncryptionService,
    AsaasApiService,
    AsaasTokenInterceptor,
  ],
  exports: [
    IntegrationService,
    AsaasIntegrationService,
    AsaasEncryptionService,
    AsaasApiService,
    AsaasTokenInterceptor,
  ],
})
export class IntegrationModule {}

