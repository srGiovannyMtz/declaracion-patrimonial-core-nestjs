import { Injectable, UnauthorizedException } from '@nestjs/common';
import { CreateAuthDto } from './dto/create-auth.dto';
import { UpdateAuthDto } from './dto/update-auth.dto';
import { UsuariosService } from 'src/usuarios/usuarios.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private usuariosService: UsuariosService,
    private jwtService: JwtService,
  ) { }

  async login(correo: string, password: string): Promise<{ access_token: string }> {
    const usuario = await this.usuariosService.findByCorreo(correo);

    if (!usuario) {
      throw new UnauthorizedException('Correo o contraseña incorrectos');
    }

    const match = await bcrypt.compare(password, usuario.password);
    if (!match) {
      throw new UnauthorizedException('Correo o contraseña incorrectos');
    }

    const payload = {
      sub: usuario._id,
      email: usuario.correo,
      roles: usuario.roles,
      permissions: usuario.permisos,
    };

    const token = this.jwtService.sign(payload);

    return { access_token: token };
  }
}
