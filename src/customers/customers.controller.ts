import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseInterceptors,
  UploadedFile,
  Query,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { CustomersService } from "./customers.service";
import { CreateCustomerDto } from "./dto/create-customer.dto";
import { UpdateCustomerDto, UploadAvatarDto } from "./dto/update-customer.dto";
import { SkipCompanyAccessGuard } from "../common/decorators/skip-company-access.guard.decorator";

@SkipCompanyAccessGuard()
@Controller("customers")
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  @Post()
  create(@Body() createCustomerDto: CreateCustomerDto) {
    return this.customersService.create(createCustomerDto);
  }

  @Get()
  findAll(@Query("status") status?: string) {
    const statusFilter = status !== undefined ? status === "true" : undefined;
    return this.customersService.findAll(statusFilter);
  }

  @Get("unassociated")
  findUnassociated() {
    return this.customersService.findUnassociated();
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.customersService.findOne(+id);
  }

  @Patch(":id")
  update(
    @Param("id") id: string,
    @Body() updateCustomerDto: UpdateCustomerDto
  ) {
    return this.customersService.update(+id, updateCustomerDto);
  }

  @Delete(":id")
  remove(@Param("id") id: string) {
    return this.customersService.remove(+id);
  }

  @Post(":id/avatar")
  uploadAvatar(
    @Param("id") id: string,
    @Body() uploadAvatarDto: UploadAvatarDto
  ) {
    return this.customersService.uploadAvatar(uploadAvatarDto, +id);
  }

  @Post(":id/avatar/file")
  @UseInterceptors(FileInterceptor("avatar"))
  uploadAvatarFile(
    @Param("id") id: string,
    @UploadedFile() file: Express.Multer.File
  ) {
    return this.customersService.uploadAvatarFile(file, +id);
  }
}
