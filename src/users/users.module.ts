import { Module, forwardRef } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { UserCompanyModule } from '../user_company/user-company.module';
import { Analyst } from '../analysts/entities/analyst.entity';

@Module({
  controllers: [UsersController],
  providers: [UsersService],
  imports: [
    TypeOrmModule.forFeature([User, Analyst]),
    forwardRef(() => UserCompanyModule),
  ],
})
export class UsersModule {}
