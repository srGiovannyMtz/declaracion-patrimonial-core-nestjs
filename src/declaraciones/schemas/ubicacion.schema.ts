import { Prop, Schema } from "@nestjs/mongoose";
import { EntidadFederativa } from "./entidadFederativa.schema";

@Schema()
export class Ubicacion {
  @Prop({ maxLength: 2, required: true })
  pais: string;

  @Prop({ type: () => EntidadFederativa, required: true })
  entidadFederativa: EntidadFederativa;
}