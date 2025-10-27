import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { Monto } from './monto.schema';
import { TipoInstrumento } from './tipoInstrumento.schema';

@Schema({ _id: false })
class ActividadIndustrialItem {
  @Prop({ type: () => Monto, required: true })
  remuneracion: Monto;

  @Prop({ required: true })
  nombreRazonSocial: string;

  @Prop({ required: true })
  tipoNegocio: string;
}

@Schema({ _id: false })
class ActividadIndustrial {
  @Prop({ type: () => Monto, required: true })
  remuneracionTotal: Monto;

  @Prop({ type: [ActividadIndustrialItem], default: [] })
  actividades: ActividadIndustrialItem[];
}

@Schema({ _id: false })
class ActividadFinancieraItem {
  @Prop({ type: () => Monto, required: true })
  remuneracion: Monto;

  @Prop({ type: () => TipoInstrumento, required: true })
  tipoInstrumento: TipoInstrumento;
}

@Schema({ _id: false })
class ActividadFinanciera {
  @Prop({ type: () => Monto, required: true })
  remuneracionTotal: Monto;

  @Prop({ type: [ActividadFinancieraItem], default: [] })
  actividades: ActividadFinancieraItem[];
}

@Schema({ _id: false })
class ServicioProfesionalItem {
  @Prop({ type: () => Monto, required: true })
  remuneracion: Monto;

  @Prop({ required: true })
  tipoServicio: string;
}

@Schema({ _id: false })
class ServiciosProfesionales {
  @Prop({ type: () => Monto, required: true })
  remuneracionTotal: Monto;

  @Prop({ type: [ServicioProfesionalItem], default: [] })
  servicios: ServicioProfesionalItem[];
}

@Schema({ _id: false })
class BienEnajenadoItem {
  @Prop({ type: () => Monto, required: true })
  remuneracion: Monto;

  @Prop({ required: true })
  tipoBienEnajenado: string;
}

@Schema({ _id: false })
class EnajenacionBienes {
  @Prop({ type: () => Monto, required: true })
  remuneracionTotal: Monto;

  @Prop({ type: [BienEnajenadoItem], default: [] })
  bienes: BienEnajenadoItem[];
}

@Schema({ _id: false })
class OtroIngresoItem {
  @Prop({ type: () => Monto, required: true })
  remuneracion: Monto;

  @Prop({ required: true })
  tipoIngreso: string;
}

@Schema({ _id: false })
class OtrosIngresos {
  @Prop({ type: () => Monto, required: true })
  remuneracionTotal: Monto;

  @Prop({ type: [OtroIngresoItem], default: [] })
  ingresos: OtroIngresoItem[];
}

@Schema({ _id: false })
export class Ingresos extends Document {
  @Prop({ type: () => Monto, required: false })
  remuneracionMensualCargoPublico: Monto;

  @Prop({ type: () => Monto, required: false })
  remuneracionAnualCargoPublico: Monto;

  @Prop({ type: () => Monto, required: false })
  remuneracionConclusionCargoPublico: Monto;

  @Prop({ type: () => Monto, required: false })
  otrosIngresosMensualesTotal: Monto;

  @Prop({ type: () => Monto, required: false })
  otrosIngresosAnualesTotal: Monto;

  @Prop({ type: () => Monto, required: false })
  otrosIngresosConclusionTotal: Monto;

  @Prop({ type: () => ActividadIndustrial })
  actividadIndustrialComercialEmpresarial: ActividadIndustrial;

  @Prop({ type: () => ActividadFinanciera })
  actividadFinanciera: ActividadFinanciera;

  @Prop({ type: () => ServiciosProfesionales })
  serviciosProfesionales: ServiciosProfesionales;

  @Prop({ type: () => EnajenacionBienes })
  enajenacionBienes: EnajenacionBienes;

  @Prop({ type: () => OtrosIngresos })
  otrosIngresos: OtrosIngresos;

  @Prop({ type: () => Monto, required: false })
  ingresoMensualNetoDeclarante: Monto;

  @Prop({ type: () => Monto, required: false })
  ingresoAnualNetoDeclarante: Monto;

  @Prop({ type: () => Monto, required: false })
  ingresoConclusionNetoDeclarante: Monto;

  @Prop({ type: () => Monto, required: false })
  ingresoMensualNetoParejaDependiente: Monto;

  @Prop({ type: () => Monto, required: false })
  ingresoAnualNetoParejaDependiente: Monto;

  @Prop({ type: () => Monto, required: false })
  ingresoConclusionNetoParejaDependiente: Monto;

  @Prop({ type: () => Monto, required: false })
  totalIngresosMensualesNetos: Monto;

  @Prop({ type: () => Monto, required: false })
  totalIngresosAnualesNetos: Monto;

  @Prop({ type: () => Monto, required: false })
  totalIngresosConclusionNetos: Monto;

  @Prop()
  aclaracionesObservaciones: string;
}

export const IngresosSchema = SchemaFactory.createForClass(Ingresos);
