import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsDate,
  IsEmail,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CrearUsuarioDTO {
  @ApiProperty({ example: '12345' })
  @IsNotEmpty()
  @IsString()
  readonly num_empleado: string;

  @ApiProperty({ example: 'Juan Perez Lopez' })
  @IsNotEmpty()
  @IsString()
  readonly nombre: string;

  @ApiProperty({ example: 'juan.perez@tlajomulco.gob.mx' })
  @IsNotEmpty()
  @IsEmail()
  readonly correo: string;

  @ApiPropertyOptional({ example: 'juan.perez@tlajomulco.gob.mx' })
  @IsOptional()
  @IsString()
  readonly correo_institucional?: string;

  @ApiProperty({ example: '671166582f67af5f8f188eef' })
  @IsNotEmpty()
  @IsMongoId({ message: 'La dependencia debe ser un ObjectId válido' })
  readonly dependencia: string;

  @ApiProperty({ example: 'COORDINADOR' })
  @IsNotEmpty()
  @IsString()
  readonly nombramiento: string;

  @ApiProperty({ example: 'PELJ900101HJCRPN01' })
  @IsNotEmpty()
  @IsString()
  readonly curp: string;

  @ApiProperty({ example: 'GRUPO 1' })
  @IsNotEmpty()
  @IsString()
  readonly grupo: string;

  @ApiProperty({ example: '2024-10-01T00:00:00.000Z' })
  @IsNotEmpty()
  @Type(() => Date)
  @IsDate()
  readonly tomaPosesion: Date;

  @ApiProperty({
    example: ['ADMINISTRADOR'],
    type: [String],
  })
  @IsArray()
  @IsString({ each: true })
  readonly roles: string[];

  @ApiProperty({
    example: ['USUARIOS_CREAR', 'USUARIOS_EDITAR'],
    type: [String],
  })
  @IsArray()
  @IsString({ each: true })
  readonly permisos: string[];
}
