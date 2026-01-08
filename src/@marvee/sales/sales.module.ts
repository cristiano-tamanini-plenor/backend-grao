import { Module, forwardRef } from '@nestjs/common';
import { SalesController } from './sales.controller';
import { SalesService } from './sales.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Company } from '../../companies/entities/company.entity';
import { UserCompanyModule } from '../../user_company/user-company.module';
import { MarveeApiModule } from '../utils/marvee-api.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Company]),
    MarveeApiModule,
    forwardRef(() => UserCompanyModule), // Necessário para o CompanyAccessGuard
  ],
  controllers: [SalesController],
  providers: [SalesService],
  exports: [SalesService],
})
export class SalesModule {}

