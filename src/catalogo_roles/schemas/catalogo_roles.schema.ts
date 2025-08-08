// src/catalogos/schemas/permiso.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ collection: 'catalogo_permisos' })
export class CatalogoPermiso extends Document {
  @Prop({ required: true, unique: true })
  clave: string;

  @Prop()
  descripcion?: string;
}

export const CatalogoPermisoSchema = SchemaFactory.createForClass(CatalogoPermiso);
