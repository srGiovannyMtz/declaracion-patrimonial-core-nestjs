import { Prop, Schema } from "@nestjs/mongoose";

@Schema()
export class MunicipioAlcaldia {
  @Prop({ match: /^\d{3}$/, required: true })
  clave: string;

  @Prop({ required: true })
  valor: string;
}