import { HttpException, HttpStatus, Injectable, UnauthorizedException } from '@nestjs/common';
import { Response } from 'express';
import { UsuariosService } from 'src/usuarios/usuarios.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { LoginDTO } from './dto/login.dto';
import { Usuario } from 'src/usuarios/schemas/usuario.schema';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthService {
  constructor(
    private usuariosService: UsuariosService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) { }

  async login(data: LoginDTO, res: Response): Promise<{ accessToken: string, usuario: Usuario }> {
    const { curp, password } = data;
    const usuario = await this.usuariosService.findByCurp(curp);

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

    const accessToken = this.jwtService.sign(payload, {
      expiresIn: '8h',
      algorithm: 'HS256',
    });

    const cookieName = this.configService.get<string>('COOKIE_NAME') || 'next-tlj-declaracion-auth';
    res.cookie(cookieName, accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
    });

    return {
      accessToken: accessToken,
      usuario: usuario
    };
  }

  async getUserFromToken(token: string) {
    try {
      if (!token) throw new HttpException({ status: HttpStatus.UNAUTHORIZED, message: 'Token inválido' }, HttpStatus.UNAUTHORIZED);
      const decoded = this.jwtService.verify(token);
      if (!decoded) throw new HttpException({ status: HttpStatus.UNAUTHORIZED, message: 'Token inválido' }, HttpStatus.UNAUTHORIZED);
      const tokenUser: { username: string } = decoded.usuario;
      const validUsuario = await this.usuariosService.findOneByNumEmpleado(tokenUser.username)
      if (!validUsuario) throw new HttpException({ status: HttpStatus.UNAUTHORIZED, message: 'Token inválido' }, HttpStatus.UNAUTHORIZED);
      return decoded.usuario;
    } catch (error) {
      throw error
    }
  }
}
