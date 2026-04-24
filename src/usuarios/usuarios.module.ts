import { forwardRef, Module } from '@nestjs/common';
import { UsuariosService } from './usuarios.service';
import { UsuariosController } from './usuarios.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Usuario, UsuarioSchema } from './schemas/usuario.schema';
import { UsuarioHistorial, UsuarioHistorialSchema } from './schemas/usuarioHistorico.schema'; // 🔥 IMPORT NUEVO
import { DocumentosModule } from 'src/documentos/documentos.module';
import { CatalogoDependenciasModule } from 'src/catalogo_dependencias/catalogo_dependencias.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Usuario.name, schema: UsuarioSchema },
      { name: UsuarioHistorial.name, schema: UsuarioHistorialSchema }, // 🔥 ESTE ES EL QUE TE FALTABA
    ]),
    forwardRef(() => DocumentosModule),
    CatalogoDependenciasModule,
  ],
  controllers: [UsuariosController],
  providers: [UsuariosService],
  exports: [UsuariosService],
})
export class UsuariosModule {}