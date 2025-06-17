import { Controller, Get } from '@nestjs/common';
import { TemporalService } from './temporal.service';

@Controller('temporal')
export class TemporalController {
  constructor(private readonly temporalService: TemporalService) {}

  @Get()
  getTemporal(){
    return this.temporalService.obtenerTodos();
  }
}

