import { Module } from '@nestjs/common';
import { DeclaracionesService } from './declaraciones.service';
import { DeclaracionesController } from './declaraciones.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { DeclaracionSchema } from './schemas/declaracion.schema';
import { UsuariosModule } from 'src/usuarios/usuarios.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'declaraciones', schema:  DeclaracionSchema}
    ]),
    UsuariosModule
  ],
  controllers: [DeclaracionesController],
  providers: [DeclaracionesService],
})
export class DeclaracionesModule {}
