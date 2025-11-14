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
class EnajenacionBienItem {
  @Prop({ type: () => Monto, required: true })
  remuneracion: Monto;

  @Prop({ enum: ['MUEBLE', 'INMUEBLE', 'VEHICULO'], required: true })
  tipoBienEnajenado: string;
}

@Schema()
class EnajenacionBienes {
  @Prop({ type: () => Monto, required: true })
  remuneracionTotal: Monto;

  @Prop({ type: [EnajenacionBienItem], default: [] })
  bienes: EnajenacionBienItem[];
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
export class ActividadAnualAnterior extends Document {
  @Prop({ required: true })
  servidorPublicoAnioAnterior: boolean;

  @Prop()
  fechaIngreso: string;

  @Prop()
  fechaConclusion: string;

  @Prop({
    type: () => Monto,
    required: function () {
      return this.servidorPublicoAnioAnterior === true;
    },
  })
  remuneracionNetaCargoPublico: Monto;

  @Prop({ type: () => Monto })
  otrosIngresosTotal: Monto;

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

  @Prop({
    type: () => Monto,
    required: function () {
      return this.servidorPublicoAnioAnterior === true;
    },
  })
  ingresoNetoAnualDeclarante: Monto;

  @Prop({ type: () => Monto })
  ingresoNetoAnualParejaDependiente: Monto;

  @Prop({
    type: () => Monto,
    required: function () {
      return this.servidorPublicoAnioAnterior === true;
    },
  })
  totalIngresosNetosAnuales: Monto;

  @Prop()
  aclaracionesObservaciones: string;
}

export const ActividadAnualAnteriorSchema = SchemaFactory.createForClass(
  ActividadAnualAnterior,
);
