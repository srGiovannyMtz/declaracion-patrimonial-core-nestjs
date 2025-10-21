import { Prop, Schema } from "@nestjs/mongoose";
import { Monto } from "./monto.schema";
import { Sector } from "./sector.schema";

@Schema({ _id: false })
export class ActividadSectorPrivadoOtro {
  @Prop({ required: true })
  nombreEmpresaSociedadAsociacion: string;

  @Prop({ required: false })
  empleoCargoComision: string;

  @Prop({ required: false })
  empleoCargo: string;

  @Prop({ required: true })
  rfc: string;

  @Prop({ required: true })
  fechaIngreso: string;

  @Prop({ type: () => Monto, required: true })
  salarioMensualNeto: Monto;

  @Prop({ required: true })
  proveedorContratistaGobierno: boolean;

  @Prop({ type: () => Sector, required: true })
  sector: Sector;
}