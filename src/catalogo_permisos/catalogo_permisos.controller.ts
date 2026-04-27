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
import { CatalogoPermisosService } from './catalogo_permisos.service';
import { CatalogoPermiso } from 'src/catalogo_roles/schemas/catalogo_roles.schema';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { JwtAuthGuard } from 'src/auth/guard/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guard/roles.guard';
import { RolesUsuarioEnum } from 'src/_utils/enum/rolesUsuario.enum';

@Controller('catalogo-permisos')
export class CatalogoPermisosController {
  constructor(
    private readonly catalogoPermisosService: CatalogoPermisosService,
  ) {}
  @Get()
  async findAll() {
    return this.catalogoPermisosService.findAll();
  }

  @Get(':id')
  async findOneById(@Param('id') id: string) {
    return this.catalogoPermisosService.findOneById(id);
  }

  @Get('clave/:clave')
  async findOneByClave(@Param('clave') clave: string) {
    return this.catalogoPermisosService.findOneByClave(clave);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolesUsuarioEnum.ADMINISTRADOR, RolesUsuarioEnum.SUPER_ADMINISTRADOR)
  async create(
    @Body() permiso: Partial<CatalogoPermiso>,
  ): Promise<CatalogoPermiso> {
    return this.catalogoPermisosService.create(permiso);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolesUsuarioEnum.ADMINISTRADOR, RolesUsuarioEnum.SUPER_ADMINISTRADOR)
  async update(
    @Param('id') id: string,
    @Body() permiso: Partial<CatalogoPermiso>,
  ) {
    return this.catalogoPermisosService.update(id, permiso);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolesUsuarioEnum.ADMINISTRADOR, RolesUsuarioEnum.SUPER_ADMINISTRADOR)
  async delete(@Param('id') id: string) {
    return this.catalogoPermisosService.delete(id);
  }
}
