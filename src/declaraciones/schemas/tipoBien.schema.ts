import { Prop, Schema } from "@nestjs/mongoose";

@Schema()
export class TipoBien {
  @Prop({
    enum: ['MECA', 'APAE', 'JOYA', 'COLEC', 'OBRA', 'OTRO'],
    required: true
  })
  clave: string;

  @Prop({ required: true })
  valor: string;
}