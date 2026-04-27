import { IsOptional, IsString, IsArray, IsNumber, IsIn } from "class-validator";
import { Type } from "class-transformer";

const SORTABLE_FIELDS = [
  'createdAt',
  'finalizedAt',
  'metadata.tipo',
  'metadata.declaracionCompleta',
  'estatusDeclaracion',
  'usuario.nombre',
  'usuario.num_empleado',
] as const;

export class FilterDeclaracionesDto {
  @IsOptional()
  @IsString()
  num_empleado?: string;

  @IsOptional()
  @IsString()
  nombre?: string;

  @IsOptional()
  @IsString()
  dependencia?: string;

  @IsOptional()
  @IsArray()
  grupos?: string[]; // ["1", "2"]

  @IsOptional()
  @IsArray()
  tipos?: string[]; // ["INICIAL", "MODIFICACION", "CONCLUSION"]

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  year?: number;

  @IsOptional()
  @IsString()
  fechaInicio?: string;

  @IsOptional()
  @IsString()
  fechaFin?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  limit?: number;

  @IsOptional()
  @IsString()
  @IsIn(SORTABLE_FIELDS)
  sortBy?: string;

  @IsOptional()
  @IsString()
  @IsIn(['asc', 'desc'])
  sortOrder?: 'asc' | 'desc';

  @IsOptional()
  @IsString()
  folio?: string;

  @IsOptional()
  @IsString()
  estatus?: string;
}
