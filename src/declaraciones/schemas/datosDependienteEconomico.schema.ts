import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { DomicilioMexico } from './domicilioMexico.schema';
import { DomicilioExtranjero } from './domicilioExtranjero.schema';
import { ActividadLaboral } from './actividadLaboral.schema';
import { ParentescoRelacion } from './parentescoRelacion.schema';
import { ActividadSectorPublico } from './actividadSectorPublico.schema';
import { ActividadSectorPrivadoOtro } from './actividadSectorPrivadoOtro.schema';

@Schema()
class DependienteEconomico {
  @Prop({ enum: ['AGREGAR', 'MODIFICAR', 'SIN_CAMBIOS', 'BAJA'], required: true })
  tipoOperacion: string;

  @Prop({ required: true })
  nombre: string;

  @Prop({ required: true })
  primerApellido: string;

  @Prop({ required: true })
  segundoApellido: string;

  @Prop({ required: true })
  fechaNacimiento: string;

  @Prop({ required: true })
  rfc: string;

  @Prop({ type: () => ParentescoRelacion, required: true })
  parentescoRelacion: ParentescoRelacion;

  @Prop()
  extranjero: boolean;

  @Prop()
  curp: string;

  @Prop()
  habitaDomicilioDeclarante: boolean;

  @Prop({ enum: ['MEXICO', 'EXTRANJERO', 'SE_DESCONOCE'], required: false })
  lugarDondeReside: string;

  @Prop({ type: () => DomicilioMexico })
  domicilioMexico: DomicilioMexico;

  @Prop({ type: () => DomicilioExtranjero })
  domicilioExtranjero: DomicilioExtranjero;

  @Prop({ type: () => ActividadLaboral })
  actividadLaboral: ActividadLaboral;

  @Prop({ type: () => ActividadSectorPublico })
  actividadLaboralSectorPublico: ActividadSectorPublico;

  @Prop({ type: () => ActividadSectorPrivadoOtro })
  actividadLaboralSectorPrivadoOtro: ActividadSectorPrivadoOtro;
}

@Schema()
export class DatosDependientesEconomicos extends Document {
  @Prop({ required: true })
  ninguno: boolean;

  @Prop({ type: [DependienteEconomico], default: [] })
  dependienteEconomico: DependienteEconomico[];

  @Prop()
  aclaracionesObservaciones: string;
}

export const DatosDependientesEconomicosSchema = SchemaFactory.createForClass(DatosDependientesEconomicos);
