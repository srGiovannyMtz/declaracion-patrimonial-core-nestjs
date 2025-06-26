import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { TipoParticipacion } from './tipoParticipacion.schema';
import { Monto } from './monto.schema';
import { Ubicacion } from './ubicacion.schema';
import { Sector } from './sector.schema';

@Schema()
class ParticipacionItem {
  @Prop({ enum: ['AGREGAR', 'MODIFICAR', 'SIN_CAMBIOS', 'BAJA'], required: true })
  tipoOperacion: string;

  @Prop({ enum: ['DECLARANTE', 'PAREJA', 'DEPENDIENTE_ECONOMICO'], required: true })
  tipoRelacion: string;

  @Prop({ required: true })
  nombreEmpresaSociedadAsociacion: string;

  @Prop({ required: true })
  rfc: string;

  @Prop({ min: 1, max: 100, required: true })
  porcentajeParticipacion: number;

  @Prop({ type: () => TipoParticipacion })
  tipoParticipacion: TipoParticipacion;

  @Prop({ required: true })
  recibeRemuneracion: boolean;

  @Prop({ type: () => Monto })
  montoMensual: Monto;

  @Prop({ type: () => Ubicacion })
  ubicacion: Ubicacion;

  @Prop({ type: () => Sector })
  sector: Sector;
}

@Schema()
export class Participacion extends Document {
  @Prop({ required: true })
  ninguno: boolean;

  @Prop({ type: [ParticipacionItem], default: [] })
  participacion: ParticipacionItem[];

  @Prop()
  aclaracionesObservaciones: string;
}

export const ParticipacionSchema = SchemaFactory.createForClass(Participacion);
