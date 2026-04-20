import { Injectable } from '@nestjs/common';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { UsuariosService } from 'src/usuarios/usuarios.service';
import { Request } from 'express';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private userService: UsuariosService,
    configService: ConfigService,
  ) {
    const cookieName =
      configService.get<string>('COOKIE_NAME') || 'next-tlj-declaracion-auth';
    const jwtSecret = configService.get<string>('JWT_SECRET') || 'cisco123';

    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: Request) => {
          return req.cookies?.[cookieName] || req.cookies?.token;
        },
        ExtractJwt.fromAuthHeaderAsBearerToken(),
      ]),
      secretOrKey: jwtSecret,
    });
  }

  async validate(payload: any) {
    const user = await this.userService.findById(payload.sub);
    return {
      id: user?._id,
      num_empleado: user?.num_empleado,
      email: user?.correo,
      roles: user?.roles,
      permissions: user?.permisos,
    };
  }
}
