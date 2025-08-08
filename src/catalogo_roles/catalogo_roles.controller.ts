import { Controller, Get, Post, Body, Patch, Param, Delete, Put } from '@nestjs/common';
import { CatalogoRolesService } from './catalogo_roles.service';
import { CreateCatalogoRoleDto } from './dto/create-catalogo_role.dto';
import { UpdateCatalogoRoleDto } from './dto/update-catalogo_role.dto';
import { CatalogoRol } from 'src/catalogo_permisos/schemas/catalogo_permisos.schema';

@Controller('catalogo-roles')
export class CatalogoRolesController {
  constructor(private readonly catalogoRolesService: CatalogoRolesService) { }

  @Get()
  async findAll(): Promise<CatalogoRol[]> {
    return this.catalogoRolesService.findAll();
  }

  @Get(':id')
  async findOneById(@Param('id') id: string) {
    return this.catalogoRolesService.findOneById(id);
  }

  @Get('clave/:clave')
  async findOneByClave(@Param('clave') clave: string) {
    return this.catalogoRolesService.findOneByClave(clave);
  }

  @Post()
  async create(@Body() rol: Partial<CatalogoRol>) {
    return this.catalogoRolesService.create(rol);
  }

  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() rol: Partial<CatalogoRol>,
  ) {
    return this.catalogoRolesService.update(id, rol);
  }

  @Delete(':id')
  async delete(@Param('id') id: string) {
    return this.catalogoRolesService.delete(id);
  }

  @Post(':rolId/permisos/:permisoId')
  async addPermiso(
    @Param('rolId') rolId: string,
    @Param('permisoId') permisoId: string,
  ) {
    return this.catalogoRolesService.addPermiso(rolId, permisoId);
  }

  @Delete(':rolId/permisos/:permisoId')
  async removePermiso(
    @Param('rolId') rolId: string,
    @Param('permisoId') permisoId: string,
  ) {
    return this.catalogoRolesService.removePermiso(rolId, permisoId);
  }
}
