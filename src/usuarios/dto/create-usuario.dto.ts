import { IsArray, IsDate, IsEmail, IsNotEmpty, IsString } from 'class-validator';
import { Type } from 'class-transformer';

export class CrearUsuarioDTO {
  @IsNotEmpty()
  @IsString()
  readonly num_empleado: string;

  @IsNotEmpty()
  @IsString()
  readonly nombre: string;

  @IsNotEmpty()
  @IsEmail()
  readonly correo: string;

  @IsString()
  readonly correo_institucional?: string;

  @IsNotEmpty()
  @IsString()
  readonly dependencia: string;

  @IsNotEmpty()
  @IsString()
  readonly nombramiento: string;

  @IsNotEmpty()
  @IsString()
  readonly curp: string;

  @IsNotEmpty()
  @IsString()
  readonly grupo: string;

  @IsNotEmpty()
  @Type(() => Date)
  @IsDate()
  readonly tomaPosesion: Date;

  @IsArray()
  @IsString({ each: true })
  readonly roles: string[];

  @IsArray()
  @IsString({ each: true })
  readonly permisos: string[];
}
