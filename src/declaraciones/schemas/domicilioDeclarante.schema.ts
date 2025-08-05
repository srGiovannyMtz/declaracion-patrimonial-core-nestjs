import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { EntidadFederativa } from './entidadFederativa.schema';
import { DomicilioExtranjero } from './domicilioExtranjero.schema';
import { MunicipioAlcaldia } from './municipioAlcaldia.schema';

@Schema()
class DomicilioMexico {
  @Prop({ required: true })
  calle: string;

  @Prop({ required: true })
  numeroExterior: string;

  @Prop()
  numeroInterior: string;

  @Prop({ required: true })
  coloniaLocalidad: string;

  @Prop({ type: () => MunicipioAlcaldia, required: true })
  municipioAlcaldia: MunicipioAlcaldia;

  @Prop({ type: () => EntidadFederativa, required: true })
  entidadFederativa: EntidadFederativa;

  @Prop({ required: true })
  codigoPostal: string;
}

@Schema()
export class DomicilioDeclarante extends Document {
  @Prop({ type: () => DomicilioMexico })
  domicilioMexico: DomicilioMexico;

  @Prop({ type: () => DomicilioExtranjero })
  domicilioExtranjero: DomicilioExtranjero;

  @Prop()
  aclaracionesObservaciones: string;
}

export const DomicilioDeclaranteSchema = SchemaFactory.createForClass(DomicilioDeclarante);
