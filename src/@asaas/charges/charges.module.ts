import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ChargesController } from './charges.controller';
import { ChargesService } from './charges.service';
import { ChargeSaleLink } from './entities/charge-sale-link.entity';
import { CustomersModule } from '../customers/customers.module';
import { SalesModule } from '../../@marvee/sales/sales.module';
import { UserCompanyModule } from '../../user_company/user-company.module';
import { IntegrationModule } from '../integration/integration.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([ChargeSaleLink]),
    CustomersModule,
    SalesModule, // Adicionar SalesModule para usar SalesService
    IntegrationModule, // Para usar AsaasApiService
    forwardRef(() => UserCompanyModule), // Necessário para o CompanyAccessGuard
  ],
  controllers: [ChargesController],
  providers: [ChargesService],
  exports: [ChargesService],
})
export class ChargesModule {}

