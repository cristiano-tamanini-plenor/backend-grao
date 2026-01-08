import { Module, forwardRef } from '@nestjs/common';
import { EditValueSaleController } from './edit-value-sale.controller';
import { EditValueSaleService } from './edit-value-sale.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Company } from '../../companies/entities/company.entity';
import { UserCompanyModule } from '../../user_company/user-company.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Company]),
    forwardRef(() => UserCompanyModule), // Necessário para o CompanyAccessGuard
  ],
  controllers: [EditValueSaleController],
  providers: [EditValueSaleService],
  exports: [EditValueSaleService],
})
export class EditValueSaleModule {}

