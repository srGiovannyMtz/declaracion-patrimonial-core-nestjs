import { Prop, Schema } from "@nestjs/mongoose";

@Schema()
export class Tercero {
  @Prop({ enum: ['FISICA', 'MORAL'], required: true })
  tipoPersona: string;

  @Prop({ required: true })
  nombreRazonSocial: string;

  @Prop({ required: true })
  rfc: string;
}