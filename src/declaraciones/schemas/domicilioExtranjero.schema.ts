import { Prop, Schema } from "@nestjs/mongoose";

@Schema()
export class DomicilioExtranjero {
  @Prop({ required: true })
  calle: string;

  @Prop({ required: true })
  numeroExterior: string;

  @Prop()
  numeroInterior: string;

  @Prop({ required: true })
  ciudadLocalidad: string;

  @Prop({ required: true })
  estadoProvincia: string;

  @Prop({ maxLength: 2, required: true })
  pais: string;

  @Prop({ required: true })
  codigoPostal: string;
}