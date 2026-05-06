import {
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { EstatusDeclaracionEnum } from 'src/_utils/enum/estatusDeclaracion.enum';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class FinalizarDeclaracionDto {
  @ApiProperty({
    description: 'ID de la declaración a finalizar',
    example: '659c73634053ddaa9190d446',
  })
  @IsNotEmpty()
  @IsMongoId({ message: 'El id de la declaración debe ser un ObjectId válido.' })
  declaracionId: string;

  @ApiProperty({
    description: 'Nuevo estatus de la declaración',
    enum: EstatusDeclaracionEnum,
    example: EstatusDeclaracionEnum.CONCLUIDA,
  })
  @IsNotEmpty()
  @IsEnum(EstatusDeclaracionEnum)
  nuevoEstatus: EstatusDeclaracionEnum;

  @ApiPropertyOptional({
    example: '659c73634053ddaa9190d447',
    deprecated: true,
    description:
      'Campo legado. La autorización de finalizar ya no depende del id del usuario enviado por el cliente.',
  })
  @IsOptional()
  @IsString()
  usuarioId?: string;
}
