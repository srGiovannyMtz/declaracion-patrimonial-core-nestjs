import { Prop, Schema } from "@nestjs/mongoose";

@Schema()
export class Superficie {
  @Prop({ required: true })
  valor: number;

  @Prop({
    enum: ['m2', 'ha', 'km2'],
    default: 'm2',
    required: true
  })
  unidad: string;
}