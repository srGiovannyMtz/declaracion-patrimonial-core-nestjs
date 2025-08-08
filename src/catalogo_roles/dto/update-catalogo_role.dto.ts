import { PartialType } from '@nestjs/swagger';
import { CreateCatalogoRoleDto } from './create-catalogo_role.dto';

export class UpdateCatalogoRoleDto extends PartialType(CreateCatalogoRoleDto) {}
