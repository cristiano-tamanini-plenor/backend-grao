import { Module, forwardRef } from '@nestjs/common';
import { SubscriptionsController } from './subscriptions.controller';
import { SubscriptionsService } from './subscriptions.service';
import { UserCompanyModule } from '../../user_company/user-company.module';
import { CustomersModule } from '../customers/customers.module';
import { IntegrationModule } from '../integration/integration.module';

@Module({
  imports: [
    IntegrationModule, // Para usar AsaasApiService
    forwardRef(() => UserCompanyModule), // Necessário para o CompanyAccessGuard
    CustomersModule, // Necessário para enriquecer dados do cliente
  ],
  controllers: [SubscriptionsController],
  providers: [SubscriptionsService],
  exports: [SubscriptionsService],
})
export class SubscriptionsModule {}

