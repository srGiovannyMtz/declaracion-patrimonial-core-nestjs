import { Prop, Schema } from "@nestjs/mongoose";

@Schema()
export class TipoParticipacion {
  @Prop({ enum: ['SCIO', 'ACCI', 'COMI', 'REPR', 'APOD', 'COLB', 'BENE', 'OTRO'], required: true })
  clave: string;

  @Prop({ required: true })
  valor: string;
}