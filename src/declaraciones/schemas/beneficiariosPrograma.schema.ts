import { Prop, Schema } from "@nestjs/mongoose";

@Schema()
export class BeneficiariosPrograma {
  @Prop({
    enum: [
      'DC', 'CY', 'CON', 'CONV', 'HIJ', 'HER', 'CU', 'MA', 'PA',
      'TIO', 'PRI', 'SOB', 'AHI', 'NUE', 'YER', 'ABU', 'NIE', 'OTRO'
    ],
    required: true,
  })
  clave: string;

  @Prop({ required: true })
  valor: string;
}