// src/media/dto/create-media.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsMongoId, IsOptional, IsString } from 'class-validator';
import {
  MEDIA_ASSOCIATED_MODELS,
  MEDIA_ASSOCIATED_MODEL_VALUES,
  MediaAssociatedModel,
} from '../constants/media-associated-model.constants';

export class CreateMediaDto {
  @ApiProperty({
    description: 'ID del usuario que sube el archivo',
    example: '507f1f77bcf86cd799439011',
    required: true,
  })
  @IsMongoId()
  readonly usuarioId: string;

  @ApiProperty({
    description: 'ID del recurso asociado (opcional)',
    example: '607f1f77bcf86cd799439012',
    required: false,
  })
  @IsOptional()
  @IsString()
  @IsMongoId()
  readonly associatedId?: string;

  @ApiProperty({
    description: 'Tipo de recurso asociado',
    example: MEDIA_ASSOCIATED_MODELS.HOJA_PERCEPCION,
    required: false,
    enum: MEDIA_ASSOCIATED_MODEL_VALUES,
  })
  @IsOptional()
  @IsString()
  @IsIn(MEDIA_ASSOCIATED_MODEL_VALUES)
  readonly associatedModel?: MediaAssociatedModel;

  @ApiProperty({
    description: 'Descripción opcional del archivo',
    example: 'Documento de identificación oficial',
    required: false,
  })
  @IsOptional()
  @IsString()
  readonly description?: string;
}
