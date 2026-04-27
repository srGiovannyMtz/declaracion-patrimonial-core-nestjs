import {
  Controller,
  Get,
  Post,
  Body,
  Headers,
  UnauthorizedException,
  Req,
  Res,
  NotFoundException,
  Put,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDTO } from './dto/login.dto';
import { ConfigService } from '@nestjs/config';
import { ApiOperation, ApiParam, ApiResponse } from '@nestjs/swagger';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { UsuariosService } from 'src/usuarios/usuarios.service';
import { UpdatePasswordDto } from './dto/update-password.dto';
import { MailsService } from 'src/mails/mails.service';
import { JwtAuthGuard } from './guard/jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private usuariosService: UsuariosService,
    private mailService: MailsService,
    private configService: ConfigService,
  ) {}

  @Post('login')
  async signin(@Body() data: LoginDTO, @Res() res): Promise<any> {
    const resp = await this.authService.login(data, res);
    return res.status(200).json(resp);
  }

  @Get('v1/verify-token')
  @UseGuards(JwtAuthGuard)
  async verifyAndGetTokenContent(
    @Headers('authorization') authorizationHeader: string,
  ) {
    if (!authorizationHeader || !authorizationHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Token no encontrado');
    }
    const token = authorizationHeader.slice(7);
    if (!token) {
      throw new UnauthorizedException('Token no encontrado');
    }
    const usuario = await this.authService.getUserFromToken(token);
    return usuario;
  }

  @Get('v2/verify-token')
  @UseGuards(JwtAuthGuard)
  async verifyTokenByCookie(@Req() req): Promise<any> {
    const cookieName =
      this.configService.get<string>('COOKIE_NAME') ||
      'next-tlj-declaracion-auth';
    const cookieValue = req.cookies[cookieName];
    if (!cookieValue) throw new UnauthorizedException('Cookie no encontrada');
    const token = cookieValue;
    const usuario = await this.authService.getUserFromToken(token);
    return usuario;
  }

  @Post('reset-password')
  @ApiOperation({
    summary: 'Resetear contraseña',
    description: 'Genera una nueva contraseña aleatoria para el usuario',
  })
  @ApiResponse({
    status: 200,
    description: 'Contraseña reseteada correctamente',
  })
  @ApiResponse({ status: 404, description: 'Usuario no encontrado' })
  @ApiParam({ name: 'id', description: 'ID del usuario' })
  async resetPassword(@Body() resetPasswordDto: ResetPasswordDto) {
    const { correo } = resetPasswordDto;
    const cuenta = await this.usuariosService.findByCorreo(correo);
    if (!cuenta) throw new NotFoundException('Cuenta no encontrada');
    const tokenResp = await this.authService.generateResetToken(
      resetPasswordDto.correo,
    );
    const { token } = tokenResp;
    const urlServer = this.configService.get<string>('NEXT_URL_SERVER_WEB');
    const link = `${urlServer}/password/recuperar/${token}`;
    return await this.mailService.sendMailResetPassword(correo, link);
  }

  @Put('update-password')
  async updatePassword(@Body() updatePasswordDto: UpdatePasswordDto) {
    const { password, token } = updatePasswordDto;
    const validToken = await this.authService.verifyResetToken(token);
    if (!validToken) throw new UnauthorizedException('Token inválido');
    const { correo } = validToken;
    return await this.usuariosService.actualizarPasswordWithEmail(
      correo,
      password,
    );
  }
}
