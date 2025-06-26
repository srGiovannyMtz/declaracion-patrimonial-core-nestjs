import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { DomicilioMexico } from './domicilioMexico.schema';
import { DomicilioExtranjero } from './domicilioExtranjero.schema';
import { ActividadLaboral } from './actividadLaboral.schema';
import { ActividadSectorPublico } from './actividadSectorPublico.schema';
import { ActividadSectorPrivadoOtro } from './actividadSectorPrivadoOtro.schema';

@Schema()
export class DatosPareja extends Document {
  @Prop({ required: true })
  ninguno: boolean;

  @Prop({ enum: ['AGREGAR', 'MODIFICAR', 'SIN_CAMBIOS', 'BAJA'], required: true })
  tipoOperacion: string;

  @Prop()
  nombre: string;

  @Prop()
  primerApellido: string;

  @Prop()
  segundoApellido: string;

  @Prop()
  fechaNacimiento: string;

  @Prop()
  rfc: string;

  @Prop({ enum: ['CONYUGE', 'CONCUBINA_CONCUBINARIO_UNION_LIBRE', 'SOCIEDAD_DE_CONVIVENCIA'], required: true })
  relacionConDeclarante: string;

  @Prop()
  ciudadanoExtranjero: boolean;

  @Prop()
  curp: string;

  @Prop()
  esDependienteEconomico: boolean;

  @Prop()
  habitaDomicilioDeclarante: boolean;

  @Prop({ enum: ['MEXICO', 'EXTRANJERO', 'SE_DESCONOCE'], required: true })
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

  @Prop()
  aclaracionesObservaciones: string;
}

export const DatosParejaSchema = SchemaFactory.createForClass(DatosPareja);
