import { Module, forwardRef } from '@nestjs/common';
import { CustomersController } from './customers.controller';
import { CustomersService } from './customers.service';
import { UserCompanyModule } from '../../user_company/user-company.module';
import { IntegrationModule } from '../integration/integration.module';

@Module({
  imports: [
    IntegrationModule, // Para usar AsaasApiService
    forwardRef(() => UserCompanyModule), // Necessário para o CompanyAccessGuard
  ],
  controllers: [CustomersController],
  providers: [CustomersService],
  exports: [CustomersService],
})
export class CustomersModule {}

