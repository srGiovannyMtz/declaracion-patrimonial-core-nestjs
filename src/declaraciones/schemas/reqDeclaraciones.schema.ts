import { IsEnum, IsNumber, IsOptional, IsString, Max, Min, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

enum SortOrder {
  ASC = 'asc',
  DESC = 'desc',
}

enum NivelOrdenGobierno {
  ESTATAL = 'ESTATAL',
  MUNICIPAL = 'MUNICIPAL',
  FEDERAL = 'FEDERAL',
}

enum FormaAdquisicion {
  CPV = 'CPV',
  CSN = 'CSN',
  DNC = 'DNC',
  HRN = 'HRN',
  PRM = 'PRM',
  RST = 'RST',
  STC = 'STC',
}

class SuperficieDTO {
  @IsOptional()
  @IsNumber()
  min?: number;

  @IsOptional()
  @IsNumber()
  max?: number;
}

class ValorAdquisicionDTO {
  @IsOptional()
  @IsNumber()
  min?: number;

  @IsOptional()
  @IsNumber()
  max?: number;
}

class DatosEmpleoCargoComisionDTO {
  @IsOptional()
  @IsString()
  nombreEntePublico?: string;

  @IsOptional()
  @IsString()
  entidadFederativa?: string;

  @IsOptional()
  @IsString()
  municipioAlcaldia?: string;

  @IsOptional()
  @IsString()
  empleoCargoComision?: string;

  @IsOptional()
  @IsString()
  nivelOrdenGobierno?: string;

  /*   @IsOptional()
    @IsEnum(NivelOrdenGobierno)
    nivelOrdenGobierno?: NivelOrdenGobierno; */

  @IsOptional()
  @IsString()
  nivelEmpleoCargoComision?: string;
}

class BienesInmueblesDTO {
  @IsOptional()
  @ValidateNested()
  @Type(() => SuperficieDTO)
  superficieConstruccion?: SuperficieDTO;

  @IsOptional()
  @ValidateNested()
  @Type(() => SuperficieDTO)
  superficieTerreno?: SuperficieDTO;

  @IsOptional()
  @IsString()
  formaAdquisicion?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => ValorAdquisicionDTO)
  valorAdquisicion?: ValorAdquisicionDTO;
}

class TotalIngresosNetosDTO {
  @IsOptional()
  @IsNumber()
  min?: number;

  @IsOptional()
  @IsNumber()
  max?: number;
}

export class QueryDTO {
  @IsOptional()
  @IsString()
  id?: string;

  @IsOptional()
  @IsString()
  nombres?: string;

  @IsOptional()
  @IsString()
  primerApellido?: string;

  @IsOptional()
  @IsString()
  segundoApellido?: string;

  @IsOptional()
  @IsString()
  escolaridadNivel?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => DatosEmpleoCargoComisionDTO)
  datosEmpleoCargoComision?: DatosEmpleoCargoComisionDTO;

  @IsOptional()
  @ValidateNested()
  @Type(() => BienesInmueblesDTO)
  bienesInmuebles?: BienesInmueblesDTO;

  @IsOptional()
  @ValidateNested()
  @Type(() => TotalIngresosNetosDTO)
  totalIngresosNetos?: TotalIngresosNetosDTO;

  @IsOptional()
  @IsString()
  rfcSolicitante?: string;
}

class DatosEmpleoCargoComisionSortDTO {
  @IsOptional()
  @IsEnum(SortOrder)
  nombreEntePublico?: SortOrder;

  @IsOptional()
  @IsEnum(SortOrder)
  entidadFederativa?: SortOrder;

  @IsOptional()
  @IsEnum(SortOrder)
  municipioAlcaldia?: SortOrder;

  @IsOptional()
  @IsEnum(SortOrder)
  empleoCargoComision?: SortOrder;

  @IsOptional()
  @IsEnum(SortOrder)
  nivelEmpleoCargoComision?: SortOrder;

  @IsOptional()
  @IsEnum(SortOrder)
  nivelOrdenGobierno?: SortOrder;
}

class BienesInmueblesSortDTO {
  @IsOptional()
  @IsEnum(SortOrder)
  superficieConstruccion?: SortOrder;

  @IsOptional()
  @IsEnum(SortOrder)
  superficieTerreno?: SortOrder;

  @IsOptional()
  @IsEnum(SortOrder)
  formaAdquisicion?: SortOrder;

  @IsOptional()
  @IsEnum(SortOrder)
  valorAdquisicion?: SortOrder;
}

class SortDTO {
  @IsOptional()
  @IsEnum(SortOrder)
  nombres?: SortOrder;

  @IsOptional()
  @IsEnum(SortOrder)
  primerApellido?: SortOrder;

  @IsOptional()
  @IsEnum(SortOrder)
  segundoApellido?: SortOrder;

  @IsOptional()
  @IsEnum(SortOrder)
  escolaridadNivel?: SortOrder;

  @IsOptional()
  @IsEnum(SortOrder)
  totalIngresosNetos?: SortOrder;

  @IsOptional()
  @ValidateNested()
  @Type(() => DatosEmpleoCargoComisionSortDTO)
  datosEmpleoCargoComision?: DatosEmpleoCargoComisionSortDTO;

  @IsOptional()
  @ValidateNested()
  @Type(() => BienesInmueblesSortDTO)
  bienesInmuebles?: BienesInmueblesSortDTO;
}

export class DeclaracionSearchDTO {
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  @Max(200)
  pageSize: number = 10;

  @IsOptional()
  @ValidateNested()
  @Type(() => SortDTO)
  sort?: SortDTO;

  @IsOptional()
  @ValidateNested()
  @Type(() => QueryDTO)
  query?: QueryDTO;
}
