import { Prop, Schema } from "@nestjs/mongoose";

@Schema()
export class TipoInmueble {
  @Prop({
    enum: ['CASA', 'DPTO', 'EDIF', 'LOCC', 'BODG', 'PALC', 'RACH', 'TERR', 'OTRO'],
    required: true
  })
  clave: string;

  @Prop({ required: true })
  valor: string;
}