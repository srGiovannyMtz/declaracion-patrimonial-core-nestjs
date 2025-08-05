import { Prop, Schema } from "@nestjs/mongoose";

@Schema()
export class FormaAdquisicion {
  @Prop({
    enum: ['CPV', 'CSN', 'DNC', 'HRN', 'PRM', 'RST', 'STC'],
    required: true
  })
  clave: string;

  @Prop({ required: true })
  valor: string;
}