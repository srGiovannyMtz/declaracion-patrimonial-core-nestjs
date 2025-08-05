import { IsArray, IsEmail, IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { RolesUsuarioEnum } from 'src/_utils/enum/rolesUsuario.enum';
import { PermisosUsuarioEnum } from 'src/_utils/enum/permisosUsuario.enum';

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
  readonly password: string;

  @IsNotEmpty()
  @IsString()
  readonly dependencia: string;

  @IsNotEmpty()
  @IsString()
  readonly puesto: string;

  @IsNotEmpty()
  @IsString()
  readonly rfc: string;

  @IsNotEmpty()
  @IsString()
  readonly curp: string;

  @IsArray()
  @IsEnum(RolesUsuarioEnum, { each: true })
  readonly roles: RolesUsuarioEnum[];

  @IsArray()
  @IsEnum(PermisosUsuarioEnum, { each: true })
  readonly permisos: PermisosUsuarioEnum[];
}
