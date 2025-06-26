import { Controller, Get, Post, Body, Patch, Param, Query } from '@nestjs/common';
import { DeclaracionesService } from './declaraciones.service';
import { CreateDeclaracioneDto } from './dto/create-declaracione.dto';
import { UpdateDeclaracioneDto } from './dto/update-declaracione.dto';

@Controller('declaraciones')
export class DeclaracionesController {
  constructor(private readonly declaracionesService: DeclaracionesService) { }

  @Get('/filtro')
  filtrarUsuariosByValor(@Query('filter') filtro: string, @Query('page') page: number, @Query('pageSize') pageSize: number) {
    return this.declaracionesService.filtrarDeclaracionesByValor(filtro, page, pageSize);
  }

  @Post('/crear-declaracion')
  create(@Body() createDeclaracioneDto: CreateDeclaracioneDto) {
    return this.declaracionesService.generarNuevaDeclaracion(createDeclaracioneDto);
  }

  @Patch('/actualizar-declaracion')
  actualizarDeclaracion(@Body() updateDeclaracioneDto: UpdateDeclaracioneDto) {
    return this.declaracionesService.updateDeclaracion(updateDeclaracioneDto);
  }

  @Get(':id')
  findById(@Param('id') id: string) {
    return this.declaracionesService.findById(id);
  }

}
