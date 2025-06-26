import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DeclaracionesModule } from './declaraciones/declaraciones.module';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { UsuariosModule } from './usuarios/usuarios.module';


@Module({
  imports: [
            ConfigModule.forRoot({
              isGlobal: true
            }),
            MongooseModule.forRootAsync({
              inject:[ConfigService],
              useFactory: (config: ConfigService) => ({
                uri:config.get<string>('MONGO_URL_DB')
              })
            }),
            DeclaracionesModule,
            AuthModule,
            UsuariosModule,
          ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
