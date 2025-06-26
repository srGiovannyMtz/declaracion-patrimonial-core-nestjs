import { Prop, Schema } from "@nestjs/mongoose";
import { EntidadFederativa } from "./entidadFederativa.schema";
import { MunicipioAlcaldia } from "./municipioAlcaldia.schema";

@Schema()
export class DomicilioMexico {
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