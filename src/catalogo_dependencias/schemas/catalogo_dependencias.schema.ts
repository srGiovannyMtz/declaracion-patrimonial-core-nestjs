// src/catalogos/schemas/permiso.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ collection: 'catalogo_dependencias' })
export class CatalogoDependencias extends Document {
  @Prop({ required: true, unique: true })
  clave: string;

  @Prop({ required: true, unique: true })
  dependencia: string;

  @Prop()
  descripcion?: string;

  @Prop({ required: true })
  fecha_inicio_administracion: number

  @Prop({ required: true })
  fecha_fin_administracion: number

  @Prop({ default: true })
  activo?: boolean;
}

export const CatalogoDependenciasSchema = SchemaFactory.createForClass(CatalogoDependencias);
