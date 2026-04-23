import { Prop, Schema } from "@nestjs/mongoose";
import { DatosGenerales } from "./datosGenerales.schema";
import { DomicilioDeclarante } from "./domicilioDeclarante.schema";
import { DatosCurricularesDeclarante } from "./datosCurricularesDeclarante.schema";
import { DatosEmpleoCargoComision } from "./datosEmpleoCargoComision.schema";
import { ExperienciaLaboral } from "./experienciaLaboral.schema";
import { DatosPareja } from "./datosPareja.schema";
import { DatosDependientesEconomicos } from "./datosDependienteEconomico.schema";
import { Ingresos } from "./ingresos.schema";
import { ActividadAnualAnterior } from "./actividadAnualAnterior.schema";
import { Vehiculos } from "./vehiculos.schema";
import { BienesInmuebles } from "./bienesInmuebles.schema";
import { BienesMuebles } from "./bienesMuebles.schema";
import { InversionesCuentasValores } from "./inversiones.schema";
import { AdeudosPasivos } from "./adeudos.schema";
import { PrestamoComodato } from "./prestamoOComodato.schema";

@Schema({ _id: false })
export class SituacionPatrimonial {
  @Prop({ required: true, type: () => DatosGenerales })
  datosGenerales: DatosGenerales;

  @Prop({ type: () => DomicilioDeclarante })
  domicilioDeclarante: DomicilioDeclarante;

  @Prop({ required: true, type: () => DatosCurricularesDeclarante })
  datosCurricularesDeclarante: DatosCurricularesDeclarante;

  @Prop({ required: true, type: () => DatosEmpleoCargoComision })
  datosEmpleoCargoComision: DatosEmpleoCargoComision;

  @Prop({ required: true, type: () => ExperienciaLaboral })
  experienciaLaboral: ExperienciaLaboral;

  @Prop({ type: () => DatosPareja })
  datosPareja: DatosPareja;

  @Prop({ type: () => DatosDependientesEconomicos })
  datosDependienteEconomico: DatosDependientesEconomicos;

  @Prop({ required: true, type: () => Ingresos })
  ingresos: Ingresos;

  @Prop({ required: false, type: () => ActividadAnualAnterior })
  actividadAnualAnterior: ActividadAnualAnterior;

  @Prop({ type: () => BienesInmuebles })
  bienesInmuebles: BienesInmuebles;

  @Prop({ type: () => Vehiculos })
  vehiculos: Vehiculos;

  @Prop({ type: () => BienesMuebles })
  bienesMuebles: BienesMuebles;

  @Prop({ type: () => InversionesCuentasValores })
  inversiones: InversionesCuentasValores;

  @Prop({ type: () => AdeudosPasivos })
  adeudos: AdeudosPasivos;

  @Prop({ type: () => PrestamoComodato })
  prestamoComodato: PrestamoComodato;
}