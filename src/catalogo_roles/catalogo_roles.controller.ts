import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Put,
  UseGuards,
} from '@nestjs/common';
import { CatalogoRolesService } from './catalogo_roles.service';
import { CreateCatalogoRoleDto } from './dto/create-catalogo_role.dto';
import { UpdateCatalogoRoleDto } from './dto/update-catalogo_role.dto';
import { CatalogoRol } from 'src/catalogo_permisos/schemas/catalogo_permisos.schema';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { JwtAuthGuard } from 'src/auth/guard/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guard/roles.guard';
import { RolesUsuarioEnum } from 'src/_utils/enum/rolesUsuario.enum';

@Controller('catalogo-roles')
export class CatalogoRolesController {
  constructor(private readonly catalogoRolesService: CatalogoRolesService) {}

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
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolesUsuarioEnum.ADMINISTRADOR, RolesUsuarioEnum.SUPER_ADMINISTRADOR)
  async create(@Body() rol: Partial<CatalogoRol>) {
    return this.catalogoRolesService.create(rol);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolesUsuarioEnum.ADMINISTRADOR, RolesUsuarioEnum.SUPER_ADMINISTRADOR)
  async update(@Param('id') id: string, @Body() rol: Partial<CatalogoRol>) {
    return this.catalogoRolesService.update(id, rol);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolesUsuarioEnum.ADMINISTRADOR, RolesUsuarioEnum.SUPER_ADMINISTRADOR)
  async delete(@Param('id') id: string) {
    return this.catalogoRolesService.delete(id);
  }

  @Post(':rolId/permisos/:permisoId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolesUsuarioEnum.ADMINISTRADOR, RolesUsuarioEnum.SUPER_ADMINISTRADOR)
  async addPermiso(
    @Param('rolId') rolId: string,
    @Param('permisoId') permisoId: string,
  ) {
    return this.catalogoRolesService.addPermiso(rolId, permisoId);
  }

  @Delete(':rolId/permisos/:permisoId')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolesUsuarioEnum.ADMINISTRADOR, RolesUsuarioEnum.SUPER_ADMINISTRADOR)
  async removePermiso(
    @Param('rolId') rolId: string,
    @Param('permisoId') permisoId: string,
  ) {
    return this.catalogoRolesService.removePermiso(rolId, permisoId);
  }
}
