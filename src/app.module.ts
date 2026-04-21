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
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { MailsModule } from './mails/mails.module';
import { AuditoriasModule } from './auditorias/auditorias.module';
import { MediaModule } from './media/media.module';
import { ReportesModule } from './reportes/reportes.module';
import { CatalogoDependenciasModule } from './catalogo_dependencias/catalogo_dependencias.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true
    }),
    ServeStaticModule.forRoot(
      {
        rootPath: join(__dirname, '..', 'public'),
      }
    ),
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
    MailsModule,
    AuditoriasModule,
    MediaModule,
    ReportesModule,
    CatalogoDependenciasModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
