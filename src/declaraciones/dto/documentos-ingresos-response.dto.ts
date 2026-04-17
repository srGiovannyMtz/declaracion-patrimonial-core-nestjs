import { ApiProperty } from '@nestjs/swagger';
import { MediaResponseDto } from 'src/media/dto/media-response.dto';
import { IngresosMediaByDeclaracion } from 'src/media/media.service';

class DocumentosIngresosDataDto {
  @ApiProperty({
    description: 'Archivo de Hoja de percepción',
    type: MediaResponseDto,
    nullable: true,
  })
  hojaPercepcion: MediaResponseDto | null;

  @ApiProperty({
    description: 'Archivo de Hoja de declaración',
    type: MediaResponseDto,
    nullable: true,
  })
  hojaDeclaracion: MediaResponseDto | null;

  constructor(payload: IngresosMediaByDeclaracion, baseUrl: string) {
    this.hojaPercepcion = payload.hojaPercepcion
      ? new MediaResponseDto(payload.hojaPercepcion, baseUrl)
      : null;
    this.hojaDeclaracion = payload.hojaDeclaracion
      ? new MediaResponseDto(payload.hojaDeclaracion, baseUrl)
      : null;
  }
}

export class DocumentosIngresosResponseDto {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({ type: DocumentosIngresosDataDto })
  data: DocumentosIngresosDataDto;

  constructor(payload: IngresosMediaByDeclaracion, baseUrl: string) {
    this.success = true;
    this.data = new DocumentosIngresosDataDto(payload, baseUrl);
  }
}
