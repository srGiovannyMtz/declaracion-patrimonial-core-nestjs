import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types, Document } from 'mongoose';

export type UsuarioHistorialDocument = UsuarioHistorial & Document 

export type HistorialItem = {
  createdAt: Date;
  usuario_modifico: { nombre: string, num_empleado: string };
  usuario_id: { nombre: string, num_empleado: string };
  tipo: string;
  cambios: any;
};
type UsuarioPopulado = {
  _id: Types.ObjectId;
  nombre: string;
};

@Schema({ timestamps: true, collection: 'usuario_historial' })
export class UsuarioHistorial {
  @Prop({ type: Types.ObjectId, ref: 'Usuario', required: true })
  usuario_id: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'CatalogoDependencia' })
  dependencia: Types.ObjectId;

  @Prop()
  nombramiento: string;

  @Prop({ type: Types.ObjectId, ref: 'Usuario' })
  usuario_modifico: Types.ObjectId | UsuarioPopulado;

  @Prop()
  grupo: string;

  @Prop({ default: 'ACTUALIZACION' })
  tipo: string;

  @Prop({ type: Object }) // 🔥 opcional PRO
  cambios?: any;
}

export const UsuarioHistorialSchema =
  SchemaFactory.createForClass(UsuarioHistorial);
