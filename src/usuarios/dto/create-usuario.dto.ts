import { IsArray, IsDate, IsEmail, IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { RolesUsuarioEnum } from 'src/_utils/enum/rolesUsuario.enum';
import { PermisosUsuarioEnum } from 'src/_utils/enum/permisosUsuario.enum';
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
  @IsEnum(RolesUsuarioEnum, { each: true })
  readonly roles: RolesUsuarioEnum[];

  @IsArray()
  @IsEnum(PermisosUsuarioEnum, { each: true })
  readonly permisos: PermisosUsuarioEnum[];
}
