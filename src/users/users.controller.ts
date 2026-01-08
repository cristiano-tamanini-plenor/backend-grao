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
  ForbiddenException,
} from "@nestjs/common";
import { UsersService } from "./users.service";
import { CreateUserDto } from "./dto/create-user.dto";
import { UpdateUserDto } from "./dto/update-user.dto";
import { TokenPayloadParam } from "src/auth/params/token-payload.param";
import { TokenPayloadDto } from "src/auth/dto/token-payload.dto";
import { AuthTokenGuard } from "src/auth/guards/auth-token.guard";
import { SkipCompanyAccessGuard } from "../common/decorators/skip-company-access.guard.decorator";
import { UserCompanyService } from "../user_company/user-company.service";
import { UserType } from "./entities/user.entity";

@UseGuards(AuthTokenGuard)
@SkipCompanyAccessGuard()
@Controller("users")
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly userCompanyService: UserCompanyService,
  ) {}

  @Get("validate-user")
  validateUser(@TokenPayloadParam() tokenPayload: TokenPayloadDto) {
    return this.usersService.valideteUser(tokenPayload);
  }

  @Post()
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Get()
  findAll() {
    return this.usersService.findAll();
  }

  @Get(":id/companies")
  async getUserCompanies(
    @Param("id", ParseIntPipe) id: number,
    @TokenPayloadParam() tokenPayload: TokenPayloadDto,
  ) {
    // Verificar permissão: DEVELOPER pode ver empresas de qualquer usuário, outros só o próprio
    const isDeveloper = tokenPayload.type_user === UserType.DEVELOPER;
    const isOwnUser = id === tokenPayload.userId;

    if (!isDeveloper && !isOwnUser) {
      throw new ForbiddenException(
        "Você não tem permissão para ver empresas deste usuário",
      );
    }

    return this.userCompanyService.getUserCompanies(id);
  }

  @Get(":id")
  findOne(@Param("id", ParseIntPipe) id: number) {
    return this.usersService.findOne(id);
  }

  @Patch(":id")
  update(
    @Param("id", ParseIntPipe) id: number,
    @Body() updateUserDto: UpdateUserDto,
    @TokenPayloadParam() tokenPayload: TokenPayloadDto
  ) {
    return this.usersService.update(id, updateUserDto, tokenPayload);
  }

  @Delete(":id")
  remove(@Param("id") id: string) {
    return this.usersService.remove(+id);
  }
}
