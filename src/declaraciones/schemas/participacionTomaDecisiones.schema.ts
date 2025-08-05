import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { Monto } from './monto.schema';
import { Ubicacion } from './ubicacion.schema';

@Schema()
class TipoInstitucion {
  @Prop({
    enum: ['OSC', 'OB', 'PP', 'GS', 'OTRO'],
    required: true,
  })
  clave: string;

  @Prop({ required: true })
  valor: string;
}

@Schema()
class ParticipacionTomaItem {
  @Prop({ enum: ['AGREGAR', 'MODIFICAR', 'SIN_CAMBIOS', 'BAJA'], required: true })
  tipoOperacion: string;

  @Prop({ enum: ['DECLARANTE', 'PAREJA', 'DEPENDIENTE_ECONOMICO'], required: true })
  tipoRelacion: string;

  @Prop({ type: () => TipoInstitucion, required: true })
  tipoInstitucion: TipoInstitucion;

  @Prop({ required: true })
  nombreInstitucion: string;

  @Prop({ required: true, minlength: 12, maxlength: 13 })
  rfc: string;

  @Prop({ required: true })
  puestoRol: string;

  @Prop({ type: Date, required: true })
  fechaInicioParticipacion: Date;

  @Prop({ required: true })
  recibeRemuneracion: boolean;

  @Prop({ type: () => Monto, required: true })
  montoMensual: Monto;

  @Prop({ type: () => Ubicacion, required: true })
  ubicacion: Ubicacion;
}

@Schema()
export class ParticipacionTomaDecisiones extends Document {
  @Prop({ required: true })
  ninguno: boolean;

  @Prop({ type: [ParticipacionTomaItem], default: [] })
  participacion: ParticipacionTomaItem[];

  @Prop()
  aclaracionesObservaciones: string;
}

export const ParticipacionTomaDecisionesSchema = SchemaFactory.createForClass(ParticipacionTomaDecisiones);
