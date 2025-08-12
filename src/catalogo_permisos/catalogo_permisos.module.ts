import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CatalogoPermiso, CatalogoPermisoSchema } from 'src/catalogo_roles/schemas/catalogo_roles.schema';
import { CatalogoPermisosController } from './catalogo_permisos.controller';
import { CatalogoPermisosService } from './catalogo_permisos.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: CatalogoPermiso.name, schema: CatalogoPermisoSchema }
    ])
  ],
  controllers: [CatalogoPermisosController],
  providers: [CatalogoPermisosService],
  exports: [CatalogoPermisosService]
})
export class CatalogoPermisosModule {} 