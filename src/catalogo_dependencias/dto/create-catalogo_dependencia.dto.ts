import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateCatalogoDependenciaDto {
  @ApiProperty({ example: 'DIF' })
  @IsNotEmpty()
  @IsString()
  readonly clave: string;

  @ApiProperty({ example: 'Sistema DIF Tlajomulco' })
  @IsNotEmpty()
  @IsString()
  readonly dependencia: string;

  @ApiProperty({
    example: 'Dependencia encargada de la asistencia social del municipio',
    required: false,
  })
  @IsOptional()
  @IsString()
  readonly descripcion?: string;

  @ApiProperty({ example: 2021 })
  @IsNotEmpty()
  @IsInt()
  readonly fecha_inicio_administracion: number;

  @ApiProperty({ example: 2024 })
  @IsNotEmpty()
  @IsInt()
  readonly fecha_fin_administracion: number;

  @ApiProperty({ example: true, required: false, default: true })
  @IsOptional()
  @IsBoolean()
  readonly activo?: boolean;
}
