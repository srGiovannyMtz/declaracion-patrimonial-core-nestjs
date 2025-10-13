import { Prop, Schema } from "@nestjs/mongoose";

@Schema({ _id: false })
export class Monto {
  @Prop({ required: true })
  valor: number;

  @Prop({ required: true })
  moneda: string;
}