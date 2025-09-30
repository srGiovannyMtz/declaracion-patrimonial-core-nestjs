import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { Monto } from './monto.schema';
import { Ubicacion } from './ubicacion.schema';
import { Sector } from './sector.schema';

@Schema({ _id: false })
class RepresentacionItem {
  @Prop({ enum: ['AGREGAR', 'MODIFICAR', 'SIN_CAMBIOS', 'BAJA'], required: true })
  tipoOperacion: string;

  @Prop({ enum: ['DECLARANTE', 'PAREJA', 'DEPENDIENTE_ECONOMICO'], required: true })
  tipoRelacion: string;

  @Prop({ enum: ['REPRESENTANTE', 'REPRESENTADO'], required: true })
  tipoRepresentacion: string;

  @Prop({ type: Date, required: true })
  fechaInicioRepresentacion: Date;

  @Prop({ enum: ['FISICA', 'MORAL'], required: true })
  tipoPersona: string;

  @Prop({ required: true })
  nombreRazonSocial: string;

  @Prop({ required: true, minlength: 12, maxlength: 13 })
  rfc: string;

  @Prop({ required: true })
  recibeRemuneracion: boolean;

  @Prop({ type: () => Monto, required: true })
  montoMensual: Monto;

  @Prop({ type: () => Ubicacion, required: true })  
  ubicacion: Ubicacion;

  @Prop({ type: () => Sector, required: true })
  sector: Sector;
}

@Schema({ _id: false })
export class Representacion extends Document {
  @Prop({ required: true })
  ninguno: boolean;

  @Prop({ type: [RepresentacionItem], default: [] })
  representacion: RepresentacionItem[];

  @Prop()
  aclaracionesObservaciones: string;
}

export const RepresentacioSchema = SchemaFactory.createForClass(Representacion);
