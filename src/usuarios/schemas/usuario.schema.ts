import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, FilterQuery, Query, Types, UpdateQuery } from 'mongoose';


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

    @Prop({ type: Types.ObjectId, ref: 'CatalogoDependencia', required: true })
    dependencia: Types.ObjectId;

    @Prop({ required: true })
    nombramiento: string;

    @Prop({ required: true })
    grupo: string;

    @Prop({ required: true })
    curp: string;

    @Prop({ required: true })
    tomaPosesion: Date;

    @Prop({ required: true, type: [String] })
    roles: string[];

    @Prop({ required: true, type: [String] })
    permisos: string[];

}

export const UsuarioSchema = SchemaFactory.createForClass(Usuario);