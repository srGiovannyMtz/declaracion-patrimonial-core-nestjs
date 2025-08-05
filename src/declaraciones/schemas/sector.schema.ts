import { Prop, Schema } from "@nestjs/mongoose";

@Schema()
export class Sector {
  @Prop({
    enum: [
      'AGRI', 'MIN', 'EELECT', 'CONS', 'INDMANU', 'CMAYOR', 'CMENOR',
      'TRANS', 'MEDIOM', 'SERVFIN', 'SERVINM', 'SERVPROF', 'SERVCORP',
      'SERVS', 'SERVESPAR', 'SERVALOJ', 'OTRO'
    ],
    required: true,
  })
  clave: string;

  @Prop({ required: true })
  valor: string;
}