import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, FilterQuery, Query, Types, UpdateQuery } from 'mongoose';
import { PermisosUsuarioEnum } from 'src/_utils/enum/permisosUsuario.enum';
import { RolesUsuarioEnum } from 'src/_utils/enum/rolesUsuario.enum';

export type UsuarioDocumento = Usuario & Document;

@Schema({ timestamps: true })
export class Usuario {

    @Prop({ required: true })
    num_empleado: string;

    @Prop({ required: true })
    nombre: string;

    @Prop({ required: true })
    correo: string;

    @Prop({ required: false })
    correo_institucional: string;

    @Prop({ required: true })
    password: string;

    @Prop({ required: true })
    dependencia: string;

    @Prop({ required: true })
    nombramiento: string;

    @Prop({ required: true })
    grupo: string;

    @Prop({ required: true })
    curp: string;

    @Prop({ required: true })
    tomaPosesion: Date;

    @Prop({ required: true, enum: RolesUsuarioEnum, type: [String] })
    roles: RolesUsuarioEnum[];

    @Prop({ required: true, enum: PermisosUsuarioEnum, type: [String] })
    permisos: PermisosUsuarioEnum[];

}

export const UsuarioSchema = SchemaFactory.createForClass(Usuario);