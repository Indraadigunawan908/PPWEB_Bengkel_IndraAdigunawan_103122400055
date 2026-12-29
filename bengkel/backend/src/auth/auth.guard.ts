import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private jwt: JwtService) {}

  async canActivate(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest();
    const [tipe, token] = (req.headers.authorization ?? '').split(' ');
    if (tipe !== 'Bearer' || !token) throw new UnauthorizedException('Silakan login dulu');
    try {
      req.user = await this.jwt.verifyAsync(token);
    } catch {
      throw new UnauthorizedException('Sesi tidak valid atau kedaluwarsa, login lagi');
    }
    return true;
  }
}
