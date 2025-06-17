import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { DeclaracionesService } from './declaraciones.service';
import { CreateDeclaracioneDto } from './dto/create-declaracione.dto';
import { UpdateDeclaracioneDto } from './dto/update-declaracione.dto';

@Controller('declaraciones')
export class DeclaracionesController {
  constructor(private readonly declaracionesService: DeclaracionesService) {}

  @Post()
  create(@Body() createDeclaracioneDto: CreateDeclaracioneDto) {
    return this.declaracionesService.create(createDeclaracioneDto);
  }

  @Get()
  findAll() {
    return this.declaracionesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.declaracionesService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateDeclaracioneDto: UpdateDeclaracioneDto) {
    return this.declaracionesService.update(+id, updateDeclaracioneDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.declaracionesService.remove(+id);
  }
}
