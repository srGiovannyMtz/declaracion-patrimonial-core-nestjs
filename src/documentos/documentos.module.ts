import { forwardRef, Module } from '@nestjs/common';
import { DocumentosService } from './documentos.service';
import { DocumentosController } from './documentos.controller';
import { UsuariosModule } from 'src/usuarios/usuarios.module';
import { MediaModule } from 'src/media/media.module';

@Module({
  imports: [
    forwardRef(() => UsuariosModule),
  ],
  controllers: [DocumentosController],
  providers: [DocumentosService],
  exports: [DocumentosService],
})
export class DocumentosModule { }
