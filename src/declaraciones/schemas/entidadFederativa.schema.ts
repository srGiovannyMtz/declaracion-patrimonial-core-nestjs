import { Prop, Schema } from "@nestjs/mongoose";

@Schema()
export class EntidadFederativa {
  @Prop({ match: /^\d{2}$/, required: true })
  clave: string;

  @Prop({ required: true })
  valor: string;
}