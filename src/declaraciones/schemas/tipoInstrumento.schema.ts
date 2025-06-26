import { Prop, Schema } from "@nestjs/mongoose";

@Schema()
export class TipoInstrumento {
  @Prop({
    enum: ['CAP', 'FIN', 'OPR', 'SSI', 'VBU', 'BON', 'OTRO'],
    required: true
  })
  clave: string;

  @Prop({ required: true })
  valor: string;
}