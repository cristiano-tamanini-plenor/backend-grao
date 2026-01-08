import { Controller, Get, UseGuards } from "@nestjs/common";
import { UserCompanyService } from "./user-company.service";
import { AuthTokenGuard } from "../auth/guards/auth-token.guard";
import { TokenPayloadParam } from "../auth/params/token-payload.param";
import { TokenPayloadDto } from "../auth/dto/token-payload.dto";

@UseGuards(AuthTokenGuard)
@Controller("user/companies")
export class UserCompaniesController {
  constructor(private readonly userCompanyService: UserCompanyService) {}

  @Get()
  async getUserCompanies(@TokenPayloadParam() tokenPayload: TokenPayloadDto) {
    return this.userCompanyService.getUserCompanies(tokenPayload.userId);
  }
}
