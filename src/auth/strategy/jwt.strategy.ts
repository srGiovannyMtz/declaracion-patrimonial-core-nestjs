import { Injectable } from "@nestjs/common";
import { ExtractJwt, Strategy } from "passport-jwt";
import { PassportStrategy } from '@nestjs/passport';
import { UsuariosService } from "src/usuarios/usuarios.service";
import { Request } from 'express';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {

  constructor(private userService: UsuariosService) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: Request) => {
          return req.cookies?.token;
        },
      ]),
      secretOrKey: 'cisco123',
    });
  }

  async validate(payload: any) {
    const user = await this.userService.findById(payload.sub);
    return {
      id: user?._id,
      email: user?.correo,
      roles: user?.roles,
      permissions: user?.permisos,
    };
  }
}
