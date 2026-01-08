import { Module, forwardRef } from '@nestjs/common';
import { MyDashboardService } from './my-dashboard.service';
import { MyDashboardController, MyDashboardCompanyController } from './my-dashboard.controller';
import { ExtractModule } from '../@marvee/extract/extract.module';
import { UserCompanyModule } from '../user_company/user-company.module';
import { PurchasesModule } from '../@marvee/purchases/purchases.module';

@Module({
  imports: [
    ExtractModule,
    PurchasesModule,
    forwardRef(() => UserCompanyModule), // Necessário para o CompanyAccessGuard
  ],
  controllers: [MyDashboardController, MyDashboardCompanyController],
  providers: [MyDashboardService],
  exports: [MyDashboardService],
})
export class MyDashboardModule {}

