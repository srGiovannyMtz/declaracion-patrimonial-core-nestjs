import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { CatalogoDependenciasService } from './catalogo_dependencias.service';
import { CreateCatalogoDependenciaDto } from './dto/create-catalogo_dependencia.dto';
import { UpdateCatalogoDependenciaDto } from './dto/update-catalogo_dependencia.dto';

@Controller('catalogo-dependencias')
export class CatalogoDependenciasController {
  constructor(private readonly catalogoDependenciasService: CatalogoDependenciasService) {}

  @Post()
  create(@Body() createCatalogoDependenciaDto: CreateCatalogoDependenciaDto) {
    return this.catalogoDependenciasService.create(createCatalogoDependenciaDto);
  }

  @Get()
  findAll() {
    return this.catalogoDependenciasService.findAll();
  }

  @Get('paginado')
  findAllPaginated(@Query('page') page: number = 1, @Query('limit') limit: number = 10) {
    return this.catalogoDependenciasService.findAllPaginated(page, limit);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.catalogoDependenciasService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateCatalogoDependenciaDto: UpdateCatalogoDependenciaDto) {
    return this.catalogoDependenciasService.update(id, updateCatalogoDependenciaDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.catalogoDependenciasService.remove(id);
  }

  @Patch(':id/reactivar')
  reactivate(@Param('id') id: string) {
    return this.catalogoDependenciasService.reactivate(id);
  }
}
