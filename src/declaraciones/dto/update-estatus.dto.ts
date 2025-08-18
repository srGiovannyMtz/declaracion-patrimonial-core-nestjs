import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { EstatusDeclaracionEnum } from '../../_utils/enum/estatusDeclaracion.enum';

export class UpdateEstatusDto {
  @IsString()
  @IsNotEmpty()
  declaracionId: string;

  @IsEnum(EstatusDeclaracionEnum)
  nuevoEstatus: EstatusDeclaracionEnum;
}