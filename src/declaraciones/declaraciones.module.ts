import { Module } from '@nestjs/common';
import { DeclaracionesService } from './declaraciones.service';
import { DeclaracionesController } from './declaraciones.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { DeclaracionSchema } from './schemas/declaracion.schema';
import { UsuariosModule } from 'src/usuarios/usuarios.module';
import { DocumentosModule } from 'src/documentos/documentos.module';
import { MediaModule } from 'src/media/media.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'declaraciones', schema: DeclaracionSchema },
    ]),
    UsuariosModule,
    DocumentosModule,
    MediaModule,
  ],
  controllers: [DeclaracionesController],
  providers: [DeclaracionesService],
})
export class DeclaracionesModule {}
