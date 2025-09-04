import { Prop, Schema } from "@nestjs/mongoose";
import { Monto } from "./monto.schema";
import { Sector } from "./sector.schema";

@Schema()
export class ActividadSectorPrivadoOtro {
  @Prop({ required: true })
  nombreEmpresaSociedadAsociacion: string;

  @Prop({ required: true })
  empleoCargoComision: string;

  @Prop({ required: true })
  rfc: string;

  @Prop({ required: true })
  empleoCargo: string;

  @Prop({ required: true })
  fechaIngreso: string;

  @Prop({ type: () => Monto, required: true })
  salarioMensualNeto: Monto;

  @Prop({ required: true })
  proveedorContratistaGobierno: boolean;

  @Prop({ type: () => Sector, required: true })
  sector: Sector;
}