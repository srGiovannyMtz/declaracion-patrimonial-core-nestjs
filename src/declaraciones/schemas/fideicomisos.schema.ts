import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { Sector } from './sector.schema';

@Schema()
class Persona {
  @Prop({ enum: ['FISICA', 'MORAL'], required: true })
  tipoPersona: string;

  @Prop({ required: false })
  nombreRazonSocial: string;

  @Prop({ required: true, minlength: 12, maxlength: 13 })
  rfc: string;
}

@Schema()
class Fiduciario {
  @Prop({ required: true })
  nombreRazonSocial: string;

  @Prop({ required: true, minlength: 12, maxlength: 13 })
  rfc: string;
}

@Schema()
class FideicomisoItem {
  @Prop({ enum: ['AGREGAR', 'MODIFICAR', 'SIN_CAMBIOS', 'BAJA'], required: true })
  tipoOperacion: string;

  @Prop({ enum: ['DECLARANTE', 'PAREJA', 'DEPENDIENTE_ECONOMICO'], required: true })
  tipoRelacion: string;

  @Prop({ enum: ['PUBLICO', 'PRIVADO', 'MIXTO'], required: true })
  tipoFideicomiso: string;

  @Prop({
    enum: ['FIDEICOMITENTE', 'FIDUCIARIO', 'FIDEICOMISARIO', 'COMITE_TECNICO'],
    required: true,
  })
  tipoParticipacion: string;

  @Prop({ required: true, minlength: 12, maxlength: 13 })
  rfcFideicomiso: string;

  @Prop({ type: () => Persona, required: false })
  fideicomitente: Persona;

  @Prop({ type: () => Fiduciario, required: true })
  fiduciario: Fiduciario;

  @Prop({ type: () => Persona, required: true })
  fideicomisario: Persona;

  @Prop({ type: () => Sector, required: true })
  sector: Sector;

  @Prop({ enum: ['MX', 'EX'], required: true })
  extranjero: string;
}

@Schema()
export class Fideicomisos extends Document {
  @Prop({ required: true })
  ninguno: boolean;

  @Prop({ type: [FideicomisoItem], default: [] })
  fideicomiso: FideicomisoItem[];

  @Prop()
  aclaracionesObservaciones: string;
}

export const FideicomisosSchema = SchemaFactory.createForClass(Fideicomisos);
