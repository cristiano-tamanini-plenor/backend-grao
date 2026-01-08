import { Inject, Injectable, UnauthorizedException } from "@nestjs/common";
import { LoginDto } from "./dto/login.dto";
import { Repository } from "typeorm";

import { InjectRepository } from "@nestjs/typeorm";
import { HashingService } from "./hashing/hashing.service";
import { User } from "src/users/entities/user.entity";
import jwtConfig from "./config/jwt.config";
import { ConfigType } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { RefreshTokenDto } from "./dto/refresh-token.dto";

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly hashingService: HashingService, // Assuming you have a HashingService for password hashing
    @Inject(jwtConfig.KEY)
    private readonly jwtConfiguration: ConfigType<typeof jwtConfig>, // Inject JWT configuration if needed
    private readonly jwtService: JwtService // Inject JwtService for token generation
  ) {}

  async login(loginDto: LoginDto) {
    let passawordIsValid = false;
    let throwError = true;

    const user = await this.userRepository.findOneBy({
      email: loginDto.email,
      status: true,
    });

    if (user) {
      passawordIsValid = await this.hashingService.compare(
        loginDto.password,
        user.password
      );
    }

    if (passawordIsValid) {
      throwError = false;
    }

    if (throwError) {
      throw new UnauthorizedException("Usuário ou senha inválidos");
    }

    return this.createTokens(user);
  }

  private async createTokens(user: User) {
    const accessTokenPromisse = this.signJwtAsync<Partial<User>>(
      user.id,
      this.jwtConfiguration.jwtTtl,
      { email: user.email, type_user: user.type_user }
    );

    const refreshTokenPromisse = this.signJwtAsync(
      user.id,
      this.jwtConfiguration.jwtRefreshTtl
    );

    const [accessToken, refreshToken] = await Promise.all([
      accessTokenPromisse,
      refreshTokenPromisse,
    ]);

    const response = {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        type_user: user.type_user,
      },
      accessToken,
      refreshToken,
    };

    return response;
  }

  private async signJwtAsync<T>(sub: number, expiresIn: number, payload?: T) {
    return await this.jwtService.signAsync(
      {
        userId: sub,
        ...payload, // Include any additional payload data if needed
      },
      {
        audience: this.jwtConfiguration.audience,
        issuer: this.jwtConfiguration.issuer,
        secret: this.jwtConfiguration.secret,
        expiresIn,
      }
    );
  }

  async refreshTokens(refreshTokenDto: RefreshTokenDto) {
    try {
      const { sub } = await this.jwtService.verifyAsync(
        refreshTokenDto.refreshToken,
        this.jwtConfiguration
      );

      const user = await this.userRepository.findOneBy({
        id: sub,
      });

      if (!user) {
        throw new Error("User not found");
      }

      return this.createTokens(user);
    } catch (error) {
      throw new UnauthorizedException("Invalid refresh token");
    }
  }
}
