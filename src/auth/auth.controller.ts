import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { SkipCompanyAccessGuard } from '../common/decorators/skip-company-access.guard.decorator';

@SkipCompanyAccessGuard()
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService, // Assuming AuthService is injected
  ) {}

  @Post()
  login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Post('refresh')
  refreshTokens(@Body() refreshTokenDto: RefreshTokenDto) {
    return this.authService.refreshTokens(refreshTokenDto);
  }
}
