import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { JwtStrategy } from './strategy/jwt.strategy';
import { UsuariosModule } from 'src/usuarios/usuarios.module';
import { MailsModule } from 'src/mails/mails.module';

@Module({
   imports: [
    JwtModule.register({
      secret: 'cisco123',
      signOptions: { expiresIn: '1d' },
    }),
    MailsModule,
    PassportModule,
    UsuariosModule
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
})
export class AuthModule {}
