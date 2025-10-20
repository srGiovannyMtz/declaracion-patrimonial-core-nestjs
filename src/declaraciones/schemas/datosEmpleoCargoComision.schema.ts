import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { DomicilioExtranjero } from './domicilioExtranjero.schema';
import { DomicilioMexico } from './domicilioMexico.schema';

@Schema({ _id: false })
class TelefonoOficina {
  @Prop({ required: true })
  telefono: string;

  @Prop()
  extension: string;
}

@Schema({ _id: false })
class OtroEmpleoCargoComision {
  @Prop({ enum: ['FEDERAL', 'ESTATAL', 'MUNICIPAL_ALCALDIA'], required: true })
  nivelOrdenGobierno: string;

  @Prop({
    enum: ['EJECUTIVO', 'LEGISLATIVO', 'JUDICIAL', 'ORGANO_AUTONOMO'],
    required: true,
  })
  ambitoPublico: string;

  @Prop({ required: true })
  nombreEntePublico: string;

  @Prop()
  areaAdscripcion: string;

  @Prop({ required: true })
  empleoCargoComision: string;

  @Prop({ required: true })
  contratadoPorHonorarios: boolean;

  @Prop()
  nivelEmpleoCargoComision: string;

  @Prop()
  funcionPrincipal: string;

  @Prop({ type: Date, required: true })
  fechaTomaPosesion: Date;

  @Prop({ type: () => TelefonoOficina })
  telefonoOficina: TelefonoOficina;

  @Prop({ type: () => DomicilioMexico })
  domicilioMexico: DomicilioMexico;

  @Prop({ type: () => DomicilioExtranjero })
  domicilioExtranjero: DomicilioExtranjero;

  @Prop()
  aclaracionesObservaciones: string;
}

@Schema({ _id: false })
export class DatosEmpleoCargoComision extends Document {
  @Prop({
    enum: ['AGREGAR', 'MODIFICAR', 'SIN_CAMBIOS', 'BAJA'],
    required: true,
  })
  tipoOperacion: string;

  @Prop({ enum: ['FEDERAL', 'ESTATAL', 'MUNICIPAL_ALCALDIA'], required: true })
  nivelOrdenGobierno: string;

  @Prop({
    enum: ['EJECUTIVO', 'LEGISLATIVO', 'JUDICIAL', 'ORGANO_AUTONOMO'],
    required: true,
  })
  ambitoPublico: string;

  @Prop({ required: true })
  nombreEntePublico: string;

  @Prop()
  areaAdscripcion: string;

  @Prop({ required: true })
  empleoCargoComision: string;

  @Prop({ required: true })
  contratadoPorHonorarios: boolean;

  @Prop()
  nivelEmpleoCargoComision: string;

  @Prop()
  funcionPrincipal: string;

  @Prop({ type: Date, required: true })
  fechaTomaPosesion: Date;

  @Prop({ type: () => TelefonoOficina })
  telefonoOficina: TelefonoOficina;

  @Prop({ type: () => DomicilioMexico })
  domicilioMexico: DomicilioMexico;

  @Prop({ type: () => DomicilioExtranjero })
  domicilioExtranjero: DomicilioExtranjero;

  @Prop({ required: false })
  cuentaConOtroCargoPublico: boolean;

  @Prop({ type: () => OtroEmpleoCargoComision, required: false })
  otroEmpleoCargoComision: OtroEmpleoCargoComision;

  @Prop()
  aclaracionesObservaciones: string;
}

export const DatosEmpleoCargoComisionSchema = SchemaFactory.createForClass(
  DatosEmpleoCargoComision,
);
