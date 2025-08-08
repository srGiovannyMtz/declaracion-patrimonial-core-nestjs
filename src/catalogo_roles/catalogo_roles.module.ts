import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CatalogoPermisosModule } from 'src/catalogo_permisos/catalogo_permisos.module';
import { CatalogoRol, CatalogoRolSchema } from 'src/catalogo_permisos/schemas/catalogo_permisos.schema';
import { CatalogoRolesController } from './catalogo_roles.controller';
import { CatalogoRolesService } from './catalogo_roles.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: CatalogoRol.name, schema: CatalogoRolSchema }
    ]),
    CatalogoPermisosModule
  ],
  controllers: [CatalogoRolesController],
  providers: [CatalogoRolesService],
})
export class CatalogoRolesModule {}