import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { Monto } from './monto.schema';
import { BeneficiariosPrograma } from './beneficiariosPrograma.schema';

@Schema()
class TipoApoyo {
  @Prop({ enum: ['SUB', 'SER', 'OBRA', 'OTRO'], required: true })
  clave: string;

  @Prop({ required: true })
  valor: string;
}

@Schema()
class ApoyoItem {
  @Prop({ enum: ['AGREGAR', 'MODIFICAR', 'SIN_CAMBIOS', 'BAJA'], required: true })
  tipoOperacion: string;

  @Prop({ enum: ['FISICA', 'MORAL'], required: true })
  tipoPersona: string;

  @Prop({ type: () => BeneficiariosPrograma, required: true })
  BeneficiariosPrograma: BeneficiariosPrograma;

  @Prop({ required: true })
  nombrePrograma: string;

  @Prop({ required: true })
  institucionOtorgante: string;

  @Prop({ enum: ['FEDERAL', 'ESTATAL', 'MUNICIPAL_ALCALDIA'], required: true })
  nivelOrdenGobierno: string;

  @Prop({ type: () => TipoApoyo, required: true })
  tipoApoyo: TipoApoyo;

  @Prop({ enum: ['MONETARIO', 'ESPECIE'], required: true })
  formaRecepcion: string;

  @Prop({ type: () => Monto, required: true })
  montoApoyoMensual: Monto;

  @Prop()
  especifiqueApoyo: string;
}

@Schema()
export class Apoyos extends Document {
  @Prop({ required: true })
  ninguno: boolean;

  @Prop({ type: [ApoyoItem], default: [] })
  apoyo: ApoyoItem[];

  @Prop()
  aclaracionesObservaciones: string;
}

export const ApoyosSchema = SchemaFactory.createForClass(Apoyos);
