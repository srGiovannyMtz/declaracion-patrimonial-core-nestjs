import { PartialType } from '@nestjs/mapped-types';
import { CrearUsuarioDTO } from './create-usuario.dto';
import { IsBoolean, IsOptional } from 'class-validator';

export class UpdateUsuarioDto extends PartialType(CrearUsuarioDTO) {
  @IsBoolean()
  @IsOptional()
  activo?: boolean;
}