import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { Monto } from './monto.schema';
import { TipoInstrumento } from './tipoInstrumento.schema';

@Schema()
class ActividadIndustrialItem {
  @Prop({ type: () => Monto, required: true })
  remuneracion: Monto;

  @Prop({ required: true })
  nombreRazonSocial: string;

  @Prop({ required: true })
  tipoNegocio: string;
}

@Schema()
class ActividadIndustrial {
  @Prop({ type: () => Monto, required: true })
  remuneracionTotal: Monto;

  @Prop({ type: [ActividadIndustrialItem], default: [] })
  actividades: ActividadIndustrialItem[];
}

@Schema()
class ActividadFinancieraItem {
  @Prop({ type: () => Monto, required: true })
  remuneracion: Monto;

  @Prop({ type: () => TipoInstrumento, required: true })
  tipoInstrumento: TipoInstrumento;
}

@Schema()
class ActividadFinanciera {
  @Prop({ type: () => Monto, required: true })
  remuneracionTotal: Monto;

  @Prop({ type: [ActividadFinancieraItem], default: [] })
  actividades: ActividadFinancieraItem[];
}

@Schema()
class ServicioProfesionalItem {
  @Prop({ type: () => Monto, required: true })
  remuneracion: Monto;

  @Prop({ required: true })
  tipoServicio: string;
}

@Schema()
class ServiciosProfesionales {
  @Prop({ type: () => Monto, required: true })
  remuneracionTotal: Monto;

  @Prop({ type: [ServicioProfesionalItem], default: [] })
  servicios: ServicioProfesionalItem[];
}

@Schema()
class OtroIngresoItem {
  @Prop({ type: () => Monto, required: true })
  remuneracion: Monto;

  @Prop({ required: true })
  tipoIngreso: string;
}

@Schema()
class OtrosIngresos {
  @Prop({ type: () => Monto, required: true })
  remuneracionTotal: Monto;

  @Prop({ type: [OtroIngresoItem], default: [] })
  ingresos: OtroIngresoItem[];
}

@Schema()
export class Ingresos extends Document {
  @Prop({ type: () => Monto, required: true })
  remuneracionMensualCargoPublico: Monto;

  @Prop({ type: () => Monto })
  otrosIngresosMensualesTotal: Monto;

  @Prop({ type: () => ActividadIndustrial })
  actividadIndustrialComercialEmpresarial: ActividadIndustrial;

  @Prop({ type: () => ActividadFinanciera })
  actividadFinanciera: ActividadFinanciera;

  @Prop({ type: () => ServiciosProfesionales })
  serviciosProfesionales: ServiciosProfesionales;

  @Prop({ type: () => OtrosIngresos })
  otrosIngresos: OtrosIngresos;

  @Prop({ type: () => Monto, required: true })
  ingresoMensualNetoDeclarante: Monto;

  @Prop({ type: () => Monto })
  ingresoMensualNetoParejaDependiente: Monto;

  @Prop({ type: () => Monto, required: true })
  totalIngresosMensualesNetos: Monto;

  @Prop()
  aclaracionesObservaciones: string;
}

export const IngresosSchema = SchemaFactory.createForClass(Ingresos);
