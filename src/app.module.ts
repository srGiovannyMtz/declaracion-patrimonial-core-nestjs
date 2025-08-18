import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DeclaracionesModule } from './declaraciones/declaraciones.module';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { UsuariosModule } from './usuarios/usuarios.module';
import { CatalogoPermisosModule } from './catalogo_permisos/catalogo_permisos.module';
import { CatalogoRolesModule } from './catalogo_roles/catalogo_roles.module';
import { DocumentosModule } from './documentos/documentos.module';


@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true
    }),
    MongooseModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        uri: config.get<string>('MONGO_URL_DB')
      })
    }),
    DeclaracionesModule,
    AuthModule,
    UsuariosModule,
    CatalogoPermisosModule,
    CatalogoRolesModule,
    DocumentosModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
