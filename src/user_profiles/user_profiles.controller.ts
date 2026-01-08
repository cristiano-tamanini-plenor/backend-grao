import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { UserProfilesService } from './user_profiles.service';
import { CreateUserProfileDto } from './dto/create-user_profile.dto';
import { UpdateUserProfileDto } from './dto/update-user_profile.dto';
import { AuthTokenGuard } from '../auth/guards/auth-token.guard';
import { CompanyAccessGuard } from '../auth/guards/company-access.guard';
import { UseCompany } from '../common/decorators/use-company.decorator';

@UseGuards(AuthTokenGuard, CompanyAccessGuard)
@UseCompany()
@Controller('companies/:companyId/user-profiles')
export class UserProfilesController {
  constructor(private readonly userProfilesService: UserProfilesService) {}

  @Post()
  create(
    @Param('companyId', ParseIntPipe) companyId: number,
    @Body() createUserProfileDto: CreateUserProfileDto,
  ) {
    return this.userProfilesService.create(companyId, createUserProfileDto);
  }

  @Get()
  findAll(@Param('companyId', ParseIntPipe) companyId: number) {
    return this.userProfilesService.findAll(companyId);
  }

  @Get(':id')
  findOne(
    @Param('companyId', ParseIntPipe) companyId: number,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.userProfilesService.findOne(companyId, id);
  }

  @Patch(':id')
  update(
    @Param('companyId', ParseIntPipe) companyId: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUserProfileDto: UpdateUserProfileDto,
  ) {
    return this.userProfilesService.update(
      companyId,
      id,
      updateUserProfileDto,
    );
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Param('companyId', ParseIntPipe) companyId: number,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<void> {
    await this.userProfilesService.remove(companyId, id);
  }
}
