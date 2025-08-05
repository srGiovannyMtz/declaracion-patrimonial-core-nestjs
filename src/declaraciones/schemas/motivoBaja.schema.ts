import { Prop, Schema } from "@nestjs/mongoose";

@Schema()
export class MotivoBaja {
  @Prop({
    enum: ['VNT', 'DNC', 'SNT', 'OTRO'],
    required: true
  })
  clave: string;

  @Prop({ required: true })
  valor: string;
}