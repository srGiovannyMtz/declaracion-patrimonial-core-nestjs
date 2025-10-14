import { Prop, Schema } from "@nestjs/mongoose";
import { Participacion } from "./participacion.schema";
import { ParticipacionTomaDecisiones } from "./participacionTomaDecisiones.schema";
import { ClientesPrincipales } from "./clientesPrincipales.schema";
import { Apoyos } from "./apoyos.schema";
import { Representacion } from "./representaciones.schema";
import { BeneficiosPrivados } from "./beneficiosPrivados.schema";
import { Fideicomisos } from "./fideicomisos.schema";

@Schema({ _id: false })
export class Interes {
  @Prop({ type: () => Participacion })
  participacion: Participacion;

  @Prop({ type: () => ParticipacionTomaDecisiones })
  participacionTomaDecisiones: ParticipacionTomaDecisiones;

  @Prop({ type: () => Apoyos })
  apoyos: Apoyos;

  @Prop({ type: () => Representacion })
  representaciones: Representacion;

  @Prop({ type: () => ClientesPrincipales })
  clientesPrincipales: ClientesPrincipales;

  @Prop({ type: () => BeneficiosPrivados })
  beneficiosPrivados: BeneficiosPrivados;

  @Prop({ type: () => Fideicomisos })
  fideicomisos: Fideicomisos;
}
