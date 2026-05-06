import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsMongoId, IsNotEmpty, IsOptional } from 'class-validator';
import { Types } from 'mongoose';

export class UpdateDeclaracioneDto {
  @ApiProperty({ example: '659c73634053ddaa9190d446' })
  @IsNotEmpty()
  @IsMongoId({ message: 'El id de la declaración debe ser un ObjectId válido.' })
  readonly id_declaracion: Types.ObjectId;

  @ApiPropertyOptional({
    example: '659c73634053ddaa9190d447',
    deprecated: true,
    description:
      'Campo legado. La autorización del update ya no depende del id del usuario enviado por el cliente.',
  })
  @IsOptional()
  readonly id_usuario?: string;

  @ApiProperty({ example: 'datosGenerales' })
  @IsNotEmpty()
  readonly nombre_categoria: string;

  @ApiProperty({ example: 'situacionPatrimonial' })
  @IsNotEmpty()
  readonly nombre_seccion: string;

  @ApiProperty({ example: { propiedad: 'nombre', valor: 'Saúl' } })
  @IsNotEmpty()
  readonly respuestas_categoria: Record<string, any>;
}
