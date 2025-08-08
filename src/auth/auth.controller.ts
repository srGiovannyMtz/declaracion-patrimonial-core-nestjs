import { Controller, Get, Post, Body, Patch, Param, Delete, Headers, UnauthorizedException, Req, Res } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDTO } from './dto/login.dto';
import { ConfigService } from '@nestjs/config';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private configService: ConfigService,
  ) { }

  @Post('login')
  async signin(@Body() data: LoginDTO, @Res() res): Promise<any> {
    const resp = await this.authService.login(data, res);
    return res.status(200).json(resp);
  }


  @Get('v1/verify-token')
  async verifyAndGetTokenContent(@Headers('authorization') authorizationHeader: string) {
    if (!authorizationHeader || !authorizationHeader.startsWith('Bearer ')) { throw new UnauthorizedException('Token no encontrado') }
    const token = authorizationHeader.slice(7);
    if (!token) { throw new UnauthorizedException('Token no encontrado'); }
    const usuario = await this.authService.getUserFromToken(token);
    return usuario;
  }


  @Get('v2/verify-token')
  async verifyTokenByCookie(@Req() req): Promise<any> {
    const cookieName = this.configService.get<string>('COOKIE_NAME') || 'next-tlj-declaracion-auth';
    const cookieValue = req.cookies[cookieName];
    if (!cookieValue) throw new UnauthorizedException('Cookie no encontrada')
    const token = cookieValue;
    const usuario = await this.authService.getUserFromToken(token);
    return usuario;
  }
}
