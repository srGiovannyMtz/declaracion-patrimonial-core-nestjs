import { Module } from '@nestjs/common';
import { CatalogoDependenciasService } from './catalogo_dependencias.service';
import { CatalogoDependenciasController } from './catalogo_dependencias.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { CatalogoDependenciasSchema } from './schemas/catalogo_dependencias.schema';
import { CatalogoDependencia } from './entities/catalogo_dependencia.entity';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: CatalogoDependencia.name, schema: CatalogoDependenciasSchema }
    ]),
  ],
  controllers: [CatalogoDependenciasController],
  providers: [CatalogoDependenciasService],
  exports: [CatalogoDependenciasService, MongooseModule],
})
export class CatalogoDependenciasModule {}
