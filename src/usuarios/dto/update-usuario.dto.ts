import { PartialType } from '@nestjs/swagger';
import { CrearUsuarioDTO } from './create-usuario.dto';

export class UpdateUsuarioDto extends PartialType(CrearUsuarioDTO) {}
