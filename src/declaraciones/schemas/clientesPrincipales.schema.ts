import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { Monto } from './monto.schema';
import { Ubicacion } from './ubicacion.schema';
import { Sector } from './sector.schema';

@Schema()
class Empresa {
  @Prop({ required: true })
  nombreEmpresaServicio: string;

  @Prop({ required: true })
  rfc: string;
}

@Schema()
class ClientePrincipal {
  @Prop({ enum: ['FISICA', 'MORAL'], required: true })
  tipoPersona: string;

  @Prop({ required: true })
  nombreRazonSocial: string;

  @Prop({ required: true, minlength: 12, maxlength: 13 })
  rfc: string;
}

@Schema()
class ClienteItem {
  @Prop({ enum: ['AGREGAR', 'MODIFICAR', 'SIN_CAMBIOS', 'BAJA'], required: true })
  tipoOperacion: string;

  @Prop({ required: true })
  realizaActividadLucrativa: boolean;

  @Prop({ enum: ['DECLARANTE', 'PAREJA', 'DEPENDIENTE_ECONOMICO'], required: true })
  tipoRelacion: string;

  @Prop({ type: () => Empresa, required: true })
  empresa: Empresa;

  @Prop({ type: () => ClientePrincipal, required: true })
  clientePrincipal: ClientePrincipal;

  @Prop({ type: () => Sector, required: true })
  sector: Sector;

  @Prop({ type: () => Monto, required: true })
  montoAproximadoGanancia: Monto;

  @Prop({ type: () => Ubicacion, required: true })
  ubicacion: Ubicacion;
}

@Schema()
export class ClientesPrincipales extends Document {
  @Prop({ required: true })
  ninguno: boolean;

  @Prop({ type: [ClienteItem], default: [] })
  cliente: ClienteItem[];

  @Prop()
  aclaracionesObservaciones: string;
}

export const ClientesPrincipalesSchema = SchemaFactory.createForClass(ClientesPrincipales);
