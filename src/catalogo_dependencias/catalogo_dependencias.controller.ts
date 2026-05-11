import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CatalogoDependenciasService } from './catalogo_dependencias.service';
import { CreateCatalogoDependenciaDto } from './dto/create-catalogo_dependencia.dto';
import { UpdateCatalogoDependenciaDto } from './dto/update-catalogo_dependencia.dto';
import { JwtAuthGuard } from 'src/auth/guard/jwt-auth.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { RolesGuard } from 'src/auth/guard/roles.guard';
import { RolesUsuarioEnum } from 'src/_utils/enum/rolesUsuario.enum';

@Controller('catalogo-dependencias')
export class CatalogoDependenciasController {
  constructor(
    private readonly catalogoDependenciasService: CatalogoDependenciasService,
  ) {}

  @Post()
  create(@Body() createCatalogoDependenciaDto: CreateCatalogoDependenciaDto) {
    return this.catalogoDependenciasService.create(
      createCatalogoDependenciaDto,
    );
  }

  @Get()
  findAll() {
    return this.catalogoDependenciasService.findAll();
  }

  @Get('paginado')
  findAllPaginated(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('search') search: string = '',
  ) {
    return this.catalogoDependenciasService.findAllPaginated(page, limit, search);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.catalogoDependenciasService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolesUsuarioEnum.ADMINISTRADOR, RolesUsuarioEnum.SUPER_ADMINISTRADOR)
  update(
    @Param('id') id: string,
    @Body() updateCatalogoDependenciaDto: UpdateCatalogoDependenciaDto,
  ) {
    return this.catalogoDependenciasService.update(
      id,
      updateCatalogoDependenciaDto,
    );
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolesUsuarioEnum.ADMINISTRADOR, RolesUsuarioEnum.SUPER_ADMINISTRADOR)
  remove(@Param('id') id: string) {
    return this.catalogoDependenciasService.remove(id);
  }

  @Patch(':id/reactivar')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolesUsuarioEnum.ADMINISTRADOR, RolesUsuarioEnum.SUPER_ADMINISTRADOR)
  reactivate(@Param('id') id: string) {
    return this.catalogoDependenciasService.reactivate(id);
  }
}
