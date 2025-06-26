import { Prop, Schema } from "@nestjs/mongoose";

@Schema()
export class ActividadLaboral {
  @Prop({ enum: ['PUB', 'PRI', 'OTRO', 'NIN'], required: true })
  clave: string;

  @Prop({ required: true })
  valor: string;
}