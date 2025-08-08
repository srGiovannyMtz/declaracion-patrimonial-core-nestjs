import { Controller, Get, Post, Body, Patch, Param, Delete, Put } from '@nestjs/common';
import { CatalogoPermisosService } from './catalogo_permisos.service';
import { CatalogoPermiso } from 'src/catalogo_roles/schemas/catalogo_roles.schema';

@Controller('catalogo-permisos')
export class CatalogoPermisosController {
  constructor(private readonly catalogoPermisosService: CatalogoPermisosService) { }
  @Get()
  async findAll(){
    return this.catalogoPermisosService.findAll();
  }

  @Get(':id')
  async findOneById(@Param('id') id: string) {
    return this.catalogoPermisosService.findOneById(id);
  }

  @Get('clave/:clave')
  async findOneByClave(@Param('clave') clave: string){
    return this.catalogoPermisosService.findOneByClave(clave);
  }

  @Post()
  async create(@Body() permiso: Partial<CatalogoPermiso>): Promise<CatalogoPermiso> {
    return this.catalogoPermisosService.create(permiso);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() permiso: Partial<CatalogoPermiso>,
  ){
    return this.catalogoPermisosService.update(id, permiso);
  }

  @Delete(':id')
  async delete(@Param('id') id: string){
    return this.catalogoPermisosService.delete(id);
  }

}
