import { Prop, Schema } from "@nestjs/mongoose";
import { Monto } from "./monto.schema";

@Schema()
export class ActividadSectorPublico {
  @Prop({ enum: ['FEDERAL', 'ESTATAL', 'MUNICIPAL_ALCALDIA'], required: true })
  nivelOrdenGobierno: string;

  @Prop({ enum: ['EJECUTIVO', 'LEGISLATIVO', 'JUDICIAL', 'ORGANO_AUTONOMO'], required: true })
  ambitoPublico: string;

  @Prop({ required: true })
  nombreEntePublico: string;

  @Prop({ required: true })
  areaAdscripcion: string;

  @Prop({ required: true })
  empleoCargoComision: string;

  @Prop({ required: true })
  funcionPrincipal: string;

  @Prop({ type: () => Monto, required: true })
  salarioMensualNeto: Monto;

  @Prop()
  fechaIngreso: string;
}