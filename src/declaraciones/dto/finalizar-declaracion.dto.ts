// src/declaraciones/dto/finalizar-declaracion.dto.ts
import { IsNotEmpty, IsString, IsEnum, IsOptional } from 'class-validator';
import { EstatusDeclaracionEnum } from 'src/_utils/enum/estatusDeclaracion.enum';
import { ApiProperty } from '@nestjs/swagger';

export class FinalizarDeclaracionDto {
  @ApiProperty({ description: 'ID de la declaración a finalizar' })
  @IsNotEmpty()
  @IsString()
  declaracionId: string;

  @ApiProperty({ 
    description: 'Nuevo estatus de la declaración',
    enum: EstatusDeclaracionEnum,
    example: EstatusDeclaracionEnum.CONCLUIDA
  })
  @IsNotEmpty()
  @IsEnum(EstatusDeclaracionEnum)
  nuevoEstatus: EstatusDeclaracionEnum;

  @ApiProperty({ 
    description: 'ID del usuario que realiza la acción (opcional para auditoría)',
    required: false 
  })
  @IsOptional()
  @IsString()
  usuarioId?: string;
}