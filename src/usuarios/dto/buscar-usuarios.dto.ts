import { IsString, IsBoolean, IsOptional } from 'class-validator';

export class BuscarUsuariosDto {
  @IsString()
  @IsOptional()
  num_empleado?: string;

  @IsString()
  @IsOptional()
  nombre?: string;

  @IsString()
  @IsOptional()
  correo?: string;

  @IsString()
  @IsOptional()
  dependencia?: string;

  @IsString()
  @IsOptional()
  grupo?: string;

  @IsBoolean()
  @IsOptional()
  activo?: boolean;
}