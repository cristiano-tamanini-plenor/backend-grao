import {
  Controller,
  Post,
  Get,
  Delete,
  Param,
  Body,
  ParseIntPipe,
  UseGuards,
  ForbiddenException,
} from "@nestjs/common";
import { UserCompanyService } from "./user-company.service";
import { InviteUserDto } from "./dto/invite-user.dto";
import { AuthTokenGuard } from "../auth/guards/auth-token.guard";
import { CompanyAccessGuard } from "../auth/guards/company-access.guard";
import { TokenPayloadParam } from "../auth/params/token-payload.param";
import { TokenPayloadDto } from "../auth/dto/token-payload.dto";
import { UseCompany } from "../common/decorators/use-company.decorator";
import { UserType } from "../users/entities/user.entity";

@UseGuards(AuthTokenGuard, CompanyAccessGuard)
@UseCompany()
@Controller("companies/:companyId/users")
export class UserCompanyController {
  constructor(private readonly userCompanyService: UserCompanyService) {}

  @Post("invite")
  async inviteUser(
    @Param("companyId", ParseIntPipe) companyId: number,
    @Body() inviteUserDto: InviteUserDto,
    @TokenPayloadParam() tokenPayload: TokenPayloadDto
  ) {
    return this.userCompanyService.inviteUser(companyId, inviteUserDto);
  }

  @Get()
  async getCompanyUsers(@Param("companyId", ParseIntPipe) companyId: number) {
    return this.userCompanyService.getCompanyUsers(companyId);
  }

  @Post(":userId")
  async addUserToCompany(
    @Param("companyId", ParseIntPipe) companyId: number,
    @Param("userId", ParseIntPipe) userId: number,
    @TokenPayloadParam() tokenPayload: TokenPayloadDto,
  ) {
    // Verificar se o usuário tem permissão (apenas DEVELOPER e ADMIN)
    const isDeveloper = tokenPayload.type_user === UserType.DEVELOPER;
    const isAdmin = tokenPayload.type_user === UserType.ADMIN;

    if (!isDeveloper && !isAdmin) {
      throw new ForbiddenException(
        "Apenas usuários do tipo DEVELOPER e ADMIN podem vincular usuários a empresas",
      );
    }

    return this.userCompanyService.addUserToCompany(companyId, userId);
  }

  @Delete(":userId")
  async removeUserFromCompany(
    @Param("companyId", ParseIntPipe) companyId: number,
    @Param("userId", ParseIntPipe) userId: number
  ) {
    return this.userCompanyService.removeUserFromCompany(userId, companyId);
  }
}
