import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ collection: 'catalogo_roles' })
export class CatalogoRol extends Document {
  @Prop({ required: true, unique: true })
  clave: string;

  @Prop()
  descripcion?: string;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'CatalogoPermiso' }], default: [] })
  permisos: Types.ObjectId[]; 
}

export const CatalogoRolSchema = SchemaFactory.createForClass(CatalogoRol);
