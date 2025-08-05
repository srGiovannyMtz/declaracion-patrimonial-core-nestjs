import { Prop, Schema } from "@nestjs/mongoose";
import { ParentescoRelacion } from "./parentescoRelacion.schema";

@Schema()
export class Transmisor {
  @Prop({ enum: ['FISICA', 'MORAL'], required: true })
  tipoPersona: string;

  @Prop({ required: true })
  nombreRazonSocial: string;

  @Prop({ required: true })
  rfc: string;

  @Prop({ type: () => ParentescoRelacion, required: true })
  relacion: ParentescoRelacion;
}