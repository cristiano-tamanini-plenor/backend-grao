import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";

import { AnalystsModule } from "./analysts/analysts.module";
import { AuthModule } from "./auth/auth.module";
import { CompaniesModule } from "./companies/companies.module";
import { CustomersModule } from "./customers/customers.module";
import { UsersModule } from "./users/users.module";
import { UserCompanyModule } from "./user_company/user-company.module";
import { CompanyEmailConfigModule } from "./company_email_config/company-email-config.module";
import { ProjectsModule } from "./projects/projects.module";
import { RegistersModule } from "./registers/registers.module";
import { PlansModule } from "./plans/plans.module";
import { ModulesModule } from "./modules/modules.module";
import { RodoflipModule } from "./rodoflip/rodoflip.module";
import { IconsModule } from "./icons/icons.module";
import { UserProfilesModule } from "./user_profiles/user_profiles.module";
import { ProfileModule } from "./profile/profile.module";
import { AccountCategoriesModule } from "./account_categories/account-categories.module";
import { AccountCategoryMarveeModule } from "./account_category_marvee/account-category-marvee.module";
import { GerencialPlanModule } from "./gerencial_plan/gerencial-plan.module";
import { ChargesModule } from "./@asaas/charges/charges.module";
import { CustomersModule as AsaasCustomersModule } from "./@asaas/customers/customers.module";
import { SubscriptionsModule } from "./@asaas/subscriptions/subscriptions.module";
import { IntegrationModule } from "./@asaas/integration/integration.module";
import { SalesModule } from "./@marvee/sales/sales.module";
import { ExtractModule } from "./@marvee/extract/extract.module";
import { GerencialExtractModule } from "./@marvee/gerencial_extract/gerencial-extract.module";
import { PurchasesModule } from "./@marvee/purchases/purchases.module";
import { BillsToPayModule } from "./@marvee/billsToPay/bills-to-pay.module";
import { CustomersModule as MarveeCustomersModule } from "./@marvee/customers/customers.module";
import { CostCenterModule } from "./@marvee/cost_center/cost-center.module";
import { CategoriesModule } from "./@marvee/categories/categories.module";
import { MyDashboardModule } from "./my-dashboard/my-dashboard.module";
import { EditValueSaleModule } from "./@n8n/edit_value_sale/edit-value-sale.module";
import { EmailsModule } from "./emails/emails.module";

@Module({
  imports: [
    // Ativa o uso do .env
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    // Conexão principal (plenor)
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: "postgres",
        host: config.get<string>("BACKEND_DATABASE_HOST"),
        port: config.get<number>("BACKEND_DATABASE_PORT"),
        username: config.get<string>("BACKEND_DATABASE_USERNAME"),
        password: config.get<string>("BACKEND_DATABASE_PASSWORD"),
        database: config.get<string>("BACKEND_DATABASE_DATABASE"),
        autoLoadEntities: true,
        synchronize: false,
        migrationsRun: false, // roda as migrations automaticamente ao subir a app (opcional)
        migrations: ["dist/migrations/*.js"], // caminho para as migrations já compiladas
        entities: ["dist/**/*.entity.js"], // caminho para as entidades já compiladas
      }),
    }),
    AuthModule,
    UsersModule,
    CustomersModule,
    AnalystsModule,
    CompaniesModule,
    UserCompanyModule,
    CompanyEmailConfigModule,
    ProjectsModule,
    RegistersModule,
    PlansModule,
    ModulesModule,
    RodoflipModule,
    IconsModule,
    UserProfilesModule,
    ProfileModule,
    AccountCategoriesModule,
    AccountCategoryMarveeModule,
    GerencialPlanModule,
    ChargesModule,
    AsaasCustomersModule,
    SubscriptionsModule,
    IntegrationModule,
    SalesModule,
    ExtractModule,
    GerencialExtractModule,
    PurchasesModule,
    BillsToPayModule,
    MarveeCustomersModule,
    CostCenterModule,
    CategoriesModule,
    MyDashboardModule,
    EditValueSaleModule,
    EmailsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
