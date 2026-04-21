import { PartialType } from '@nestjs/swagger';
import { CreateCatalogoDependenciaDto } from './create-catalogo_dependencia.dto';

export class UpdateCatalogoDependenciaDto extends PartialType(CreateCatalogoDependenciaDto) {}
