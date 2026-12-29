import { Body, Controller, Post, UnauthorizedException, UseGuards } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

class LoginDto {
  @IsString() @IsNotEmpty() @MaxLength(50)
  username: string;

  @IsString() @IsNotEmpty() @MaxLength(100)
  password: string;
}

@Controller('auth')
export class AuthController {
  constructor(private jwt: JwtService) {}

  @Post('login')
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  async login(@Body() dto: LoginDto) {
    const { ADMIN_USERNAME, ADMIN_PASSWORD } = process.env;
    if (!ADMIN_PASSWORD || dto.username !== ADMIN_USERNAME || dto.password !== ADMIN_PASSWORD) {
      throw new UnauthorizedException('Username atau password salah');
    }
    return { token: await this.jwt.signAsync({ sub: dto.username }) };
  }
}
