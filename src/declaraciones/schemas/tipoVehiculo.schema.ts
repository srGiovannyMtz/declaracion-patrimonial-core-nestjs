import { Prop, Schema } from "@nestjs/mongoose";

@Schema()
export class TipoVehiculo {
  @Prop({
    enum: ['AUMOT', 'AERN', 'BARYA', 'OTRO'],
    required: true
  })
  clave: string;

  @Prop({ required: true })
  valor: string;
}