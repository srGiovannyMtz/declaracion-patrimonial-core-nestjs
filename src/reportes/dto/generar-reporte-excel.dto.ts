import { ApiProperty } from '@nestjs/swagger';
import { ArrayNotEmpty, IsArray, IsDateString, IsEnum } from 'class-validator';
import { TIPO_DECLARACION_ENUM } from 'src/_utils/enum/tipoDeclaracion.enum';
import { TipoReporteExcelEnum } from '../enums/tipo-reporte.enum';

export class GenerarReporteExcelDto {
  @ApiProperty({
    description: 'Fecha de inicio del rango de consulta',
    example: '2026-01-01T00:00:00.000Z',
  })
  @IsDateString()
  fechaInicio: string;

  @ApiProperty({
    description: 'Fecha de fin del rango de consulta',
    example: '2026-12-31T23:59:59.999Z',
  })
  @IsDateString()
  fechaFin: string;

  @ApiProperty({
    description: 'Tipos de declaración a incluir en el reporte',
    example: ['INICIAL', 'MODIFICACIÓN', 'CONCLUSIÓN'],
    enum: TIPO_DECLARACION_ENUM,
    isArray: true,
  })
  @IsArray()
  @ArrayNotEmpty()
  @IsEnum(TIPO_DECLARACION_ENUM, { each: true })
  tiposDeclaracion: TIPO_DECLARACION_ENUM[];

  @ApiProperty({
    description: 'Tipo de reporte de Excel a generar',
    example: TipoReporteExcelEnum.REPORTE_1,
    enum: TipoReporteExcelEnum,
  })
  @IsEnum(TipoReporteExcelEnum)
  tipoReporte: TipoReporteExcelEnum;
}
