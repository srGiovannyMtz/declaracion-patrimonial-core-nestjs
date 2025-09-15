import { IsOptional, IsString, IsArray, IsNumber } from "class-validator";
import { Type } from "class-transformer";

export class FilterDeclaracionesDto {
  @IsOptional()
  @IsString()
  num_empleado?: string;

  @IsOptional()
  @IsString()
  nombre?: string;

  @IsOptional()
  @IsString()
  dependencia?: string;

  @IsOptional()
  @IsArray()
  grupos?: string[]; // ["1", "2"]

  @IsOptional()
  @IsArray()
  tipos?: string[]; // ["INICIAL", "MODIFICACION", "CONCLUSION"]

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  year?: number;

  @IsOptional()
  @IsString()
  fechaInicio?: string;

  @IsOptional()
  @IsString()
  fechaFin?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  limit?: number;
}
