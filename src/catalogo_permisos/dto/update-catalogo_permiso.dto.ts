import { PartialType } from '@nestjs/swagger';
import { CreateCatalogoPermisoDto } from './create-catalogo_permiso.dto';

export class UpdateCatalogoPermisoDto extends PartialType(CreateCatalogoPermisoDto) {}
