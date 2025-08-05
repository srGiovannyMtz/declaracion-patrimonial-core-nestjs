import { Prop, Schema } from "@nestjs/mongoose";

@Schema()
export class TitularBien {
  @Prop({
    enum: ['DEC', 'CYG', 'CBN', 'CVV', 'DEN', 'CTER'],
    required: true
  })
  clave: string;

  @Prop({ required: true })
  valor: string;
}