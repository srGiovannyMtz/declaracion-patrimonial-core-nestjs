import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsString,
  IsBoolean,
  IsOptional,
  IsInt,
  Min,
  IsEnum,
  IsIn,
} from 'class-validator';
import { RolesUsuarioEnum } from 'src/_utils/enum/rolesUsuario.enum';

const SORTABLE_FIELDS = ['num_empleado', 'nombre', 'correo', 'grupo', 'createdAt'] as const;
export type SortableField = (typeof SORTABLE_FIELDS)[number];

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
  curp?: string;

  @IsString()
  @IsOptional()
  dependencia?: string;

  @IsString()
  @IsOptional()
  grupo?: string;

  @Transform(({ value }) => {
    if (value === undefined || value === null || value === '') {
      return undefined;
    }

    if (Array.isArray(value)) {
      return value;
    }

    if (typeof value === 'string') {
      return value
        .split(',')
        .map((role) => role.trim())
        .filter(Boolean);
    }

    return [value];
  })
  @IsArray()
  @IsEnum(RolesUsuarioEnum, { each: true })
  @IsOptional()
  roles?: RolesUsuarioEnum[];

  @IsBoolean()
  @IsOptional()
  activo?: boolean;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  page?: number;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  limit?: number;

  @IsString()
  @IsIn(SORTABLE_FIELDS)
  @IsOptional()
  sortBy?: SortableField;

  @IsString()
  @IsIn(['asc', 'desc'])
  @IsOptional()
  sortOrder?: 'asc' | 'desc';
}
