// src/media/dto/create-media.dto.ts
import { ApiProperty } from '@nestjs/swagger';

export class CreateMediaDto {
  @ApiProperty({
    description: 'ID del usuario que sube el archivo',
    example: '507f1f77bcf86cd799439011',
    required: true,
  })
  readonly usuarioId: string;

  @ApiProperty({
    description: 'ID del recurso asociado (opcional)',
    example: '607f1f77bcf86cd799439012',
    required: false,
  })
  readonly associatedId?: string;

  @ApiProperty({
    description: 'Tipo de recurso asociado',
    example: 'Declaracion',
    required: false,
    enum: ['Declaracion', 'Usuario', 'Proyecto', 'General'],
  })
  readonly associatedModel?: string;

  @ApiProperty({
    description: 'Descripción opcional del archivo',
    example: 'Documento de identificación oficial',
    required: false,
  })
  readonly description?: string;
}