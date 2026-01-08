import { Global, Module, forwardRef } from "@nestjs/common";
import { HashingService } from "./hashing/hashing.service";
import { BcryptService } from "./hashing/bcrypt.service";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { TypeOrmModule } from "@nestjs/typeorm";
import { User } from "src/users/entities/user.entity";
import { ConfigModule } from "@nestjs/config";
import jwtConfig from "./config/jwt.config";
import { JwtModule } from "@nestjs/jwt";
import { CompanyAccessGuard } from "./guards/company-access.guard";
import { UserCompanyModule } from "../user_company/user-company.module";

@Global()
@Module({
  imports: [
    TypeOrmModule.forFeature([User]), // Add your entities here if needed
    ConfigModule.forFeature(jwtConfig),
    JwtModule.registerAsync(jwtConfig.asProvider()),
    forwardRef(() => UserCompanyModule),
  ],
  controllers: [AuthController],
  providers: [
    {
      provide: HashingService,
      useClass: BcryptService,
    },
    AuthService,
    CompanyAccessGuard,
  ],
  exports: [HashingService, JwtModule, ConfigModule, CompanyAccessGuard],
})
export class AuthModule {}
