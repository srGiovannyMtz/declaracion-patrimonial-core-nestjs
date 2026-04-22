import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { Monto } from './monto.schema';
import { Sector } from './sector.schema';
import { BeneficiariosPrograma } from './beneficiariosPrograma.schema';

@Schema()
class TipoBeneficio {
  @Prop({ enum: ['S', 'C', 'D', 'O'], required: true })
  clave: string;

  @Prop({ required: true })
  valor: string;
}

@Schema()
class Otorgante {
  @Prop({ enum: ['FISICA', 'MORAL'], required: true })
  tipoPersona: string;

  @Prop({ required: false })
  nombreRazonSocial: string;

  @Prop({ required: true, minlength: 12, maxlength: 13 })
  rfc: string;
}

@Schema()
class BeneficioItem {
  @Prop({ enum: ['AGREGAR', 'MODIFICAR', 'SIN_CAMBIOS', 'BAJA'], required: true })
  tipoOperacion: string;

  @Prop({ enum: ['FISICA', 'MORAL'], required: true })
  tipoPersona: string;

  @Prop({ type: () => TipoBeneficio, required: true })
  tipoBeneficio: TipoBeneficio;

  @Prop({ type: [BeneficiariosPrograma], default: [] })
  beneficiario: BeneficiariosPrograma[];

  @Prop({ type: () => Otorgante, required: true })
  otorgante: Otorgante;

  @Prop({ enum: ['MONETARIO', 'ESPECIE'], required: true })
  formaRecepcion: string;

  @Prop()
  especifiqueBeneficio: string;

  @Prop({ type: () => Monto, required: true })
  montoMensualAproximado: Monto;

  @Prop({ type: () => Sector, required: true })
  sector: Sector;
}

@Schema()
export class BeneficiosPrivados extends Document {
  @Prop({ required: true })
  ninguno: boolean;

  @Prop({ type: [BeneficioItem], default: [] })
  beneficio: BeneficioItem[];

  @Prop()
  aclaracionesObservaciones: string;
}

export const BeneficiosPrivadosSchema = SchemaFactory.createForClass(BeneficiosPrivados);
