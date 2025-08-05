import { Prop, Schema } from "@nestjs/mongoose";

@Schema()
export class AmbitoSector {
  @Prop({ enum: ['PUB', 'PRV', 'OTR'], required: true })
  clave: string;

  @Prop({ required: true })
  valor: string;
}