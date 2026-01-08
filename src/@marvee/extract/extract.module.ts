import { Module, forwardRef } from '@nestjs/common';
import { ExtractController } from './extract.controller';
import { ExtractService } from './extract.service';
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
  controllers: [ExtractController],
  providers: [ExtractService],
  exports: [ExtractService],
})
export class ExtractModule {}

