import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  Header,
  HttpCode,
  HttpStatus,
  Res,
  NotFoundException,
  UseGuards,
  Req,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { UsuariosService } from './usuarios.service';
import { CrearUsuarioDTO } from './dto/create-usuario.dto';
import { UpdateUsuarioDto } from './dto/update-usuario.dto';
import { CambiarEstadoDto } from './dto/cambiar-estado.dto';
import { BuscarUsuariosDto } from './dto/buscar-usuarios.dto';
import { GenerarPasswordDto } from './dto/generar-password';
import { DocumentosService } from 'src/documentos/documentos.service';
import { Response } from 'express';
import { CambiarPasswordDto } from './dto/cambiar-password.dto';
import { ValidarPasswordDto } from './dto/validar-password.dto';
import { ConfigService } from '@nestjs/config';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { RolesUsuarioEnum } from 'src/_utils/enum/rolesUsuario.enum';
import { JwtAuthGuard } from 'src/auth/guard/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guard/roles.guard';
import { OwnerOrAdminGuard } from 'src/auth/guard/owner-or-admin.guard';
import {
  OwnerPolicy,
  OwnerPolicyStrategy,
} from 'src/auth/decorators/owner-policy.decorator';

@ApiTags('Usuarios')
@ApiBearerAuth()
@Controller('usuarios')
export class UsuariosController {
  constructor(
    private readonly usuariosService: UsuariosService,
    private readonly documentosService: DocumentosService,
    private configService: ConfigService,
  ) {}

  @Post('crear-usuario')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolesUsuarioEnum.ADMINISTRADOR, RolesUsuarioEnum.SUPER_ADMINISTRADOR)
  @ApiOperation({
    summary: 'Crear un nuevo usuario',
    description:
      'Crea un nuevo usuario con contraseña generada automáticamente',
  })
  @ApiResponse({ status: 201, description: 'Usuario creado correctamente' })
  @ApiResponse({ status: 400, description: 'Datos de entrada inválidos' })
  @ApiResponse({
    status: 409,
    description: 'El número de empleado o correo ya existen',
  })
  @ApiBody({ type: CrearUsuarioDTO })
  create(@Body() createUsuarioDto: CrearUsuarioDTO) {
    return this.usuariosService.create(createUsuarioDto);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolesUsuarioEnum.ADMINISTRADOR, RolesUsuarioEnum.SUPER_ADMINISTRADOR)
  @ApiOperation({
    summary: 'Obtener listado de usuarios',
    description: 'Obtiene un listado paginado de todos los usuarios',
  })
  @ApiResponse({
    status: 200,
    description: 'Listado de usuarios obtenido correctamente',
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Página a obtener (por defecto: 1)',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Límite de resultados por página (por defecto: 10)',
  })
  findAll(
    @Query('page') page = 1,
    @Query('limit') limit = 10,
    @Query('sortBy') sortBy = 'createdAt',
    @Query('sortOrder') sortOrder: 'asc' | 'desc' = 'desc',
  ) {
    return this.usuariosService.findAll(page, limit, sortBy, sortOrder);
  }

  @Get('buscar')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolesUsuarioEnum.ADMINISTRADOR, RolesUsuarioEnum.SUPER_ADMINISTRADOR)
  @ApiOperation({
    summary: 'Buscar usuarios',
    description: 'Busca usuarios según criterios específicos',
  })
  @ApiResponse({
    status: 200,
    description: 'Resultados de búsqueda obtenidos correctamente',
  })
  @ApiQuery({ type: BuscarUsuariosDto })
  search(@Query() query: BuscarUsuariosDto) {
    return this.usuariosService.search(query);
  }

  @Get('numero-empleado/:num_empleado')
  @UseGuards(JwtAuthGuard, OwnerOrAdminGuard)
  @OwnerPolicy({
    strategy: OwnerPolicyStrategy.NUM_EMPLEADO_PARAM,
    param: 'num_empleado',
  })
  @ApiOperation({
    summary: 'Obtener usuario por número de empleado',
    description: 'Obtiene los detalles de un usuario por su número de empleado',
  })
  @ApiResponse({ status: 200, description: 'Usuario encontrado' })
  @ApiResponse({ status: 404, description: 'Usuario no encontrado' })
  @ApiParam({ name: 'num_empleado', description: 'Número de empleado' })
  findOneByNumEmpleado(@Param('num_empleado') num_empleado: string) {
    return this.usuariosService.findOneByNumEmpleado(num_empleado);
  }

  @Get('descargar-responsiva/:id')
  async descargarResponsiva(
    @Param('id') id: string,
    @Query('token') token: string,
    @Res() res: Response,
  ) {
    try {
      if (!token) {
        throw new NotFoundException('Token de descarga requerido');
      }
      const pdfBuffer =
        await this.documentosService.getResponsivaByToken(token);
      res.set({
        'Content-Type': 'application/pdf',
        'Content-Disposition':
          'attachment; filename="responsiva-inscripcion.pdf"',
      });
      res.send(pdfBuffer);
    } catch (error) {
      console.error('Error en descargarResponsiva:', error);
      throw error;
    }
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, OwnerOrAdminGuard)
  @OwnerPolicy({ strategy: OwnerPolicyStrategy.USER_ID_PARAM, param: 'id' })
  @ApiOperation({
    summary: 'Obtener usuario por ID',
    description: 'Obtiene los detalles de un usuario específico por su ID',
  })
  @ApiResponse({ status: 200, description: 'Usuario encontrado' })
  @ApiResponse({ status: 404, description: 'Usuario no encontrado' })
  @ApiParam({ name: 'id', description: 'ID del usuario' })
  findOneById(@Param('id') id: string) {
    return this.usuariosService.findById(id);
  }

  @Get('curp/:curp')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolesUsuarioEnum.ADMINISTRADOR, RolesUsuarioEnum.SUPER_ADMINISTRADOR)
  @ApiOperation({
    summary: 'Obtener usuario por CURP',
    description: 'Obtiene los detalles de un usuario específico por su CURP',
  })
  @ApiResponse({ status: 200, description: 'Usuario encontrado' })
  @ApiResponse({ status: 404, description: 'Usuario no encontrado' })
  @ApiParam({ name: 'curp', description: 'CURP del usuario' })
  findOneByCurp(@Param('curp') curp: string) {
    return this.usuariosService.findByCurp(curp);
  }

  @Patch(':id/generar-password')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolesUsuarioEnum.ADMINISTRADOR, RolesUsuarioEnum.SUPER_ADMINISTRADOR)
  @HttpCode(HttpStatus.OK)
  async generarPassword(
    @Param('id') id: string,
    @Body() generarPasswordDto: GenerarPasswordDto,
  ) {
    try {
      const result = await this.usuariosService.generarNuevoPassword(
        id,
        generarPasswordDto,
      );

      const response: any = {
        success: true,
        usuario: result.usuario,
        password: result.password,
        message: 'Password generado exitosamente',
      };

      if (result.downloadToken) {
        response.downloadUrl = `${process.env.API_URL || 'http://localhost:3001'}/api/usuarios/descargar-responsiva/${id}?token=${result.downloadToken}`;
        response.message += '. Use el enlace para descargar la responsiva';
      }
      return response;
    } catch (error) {
      throw error;
    }
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolesUsuarioEnum.ADMINISTRADOR, RolesUsuarioEnum.SUPER_ADMINISTRADOR)
  @ApiOperation({
    summary: 'Actualizar usuario',
    description: 'Actualiza los datos de un usuario existente',
  })
  @ApiResponse({
    status: 200,
    description: 'Usuario actualizado correctamente',
  })
  @ApiResponse({ status: 404, description: 'Usuario no encontrado' })
  @ApiResponse({
    status: 409,
    description: 'Conflicto con datos únicos (número empleado/correo)',
  })
  @ApiParam({ name: 'id', description: 'ID del usuario a actualizar' })
  @ApiBody({ type: UpdateUsuarioDto })
  update(
    @Param('id') id: string,
    @Body() updateUsuarioDto: UpdateUsuarioDto,
    @Req() req: any, // 🔥 aquí está la magia
  ) {
    return this.usuariosService.update(id, updateUsuarioDto, req.user);
  }

  @Get(':id/historial')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolesUsuarioEnum.ADMINISTRADOR, RolesUsuarioEnum.SUPER_ADMINISTRADOR)
  getHistorial(@Param('id') id: string) {
    return this.usuariosService.getHistorialByUsuario(id);
  }

  @Patch(':id/estado')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolesUsuarioEnum.ADMINISTRADOR, RolesUsuarioEnum.SUPER_ADMINISTRADOR)
  @ApiOperation({
    summary: 'Cambiar estado de usuario',
    description: 'Activa/desactiva un usuario (borrado lógico)',
  })
  @ApiResponse({ status: 200, description: 'Estado del usuario actualizado' })
  @ApiResponse({ status: 404, description: 'Usuario no encontrado' })
  @ApiParam({ name: 'id', description: 'ID del usuario' })
  @ApiBody({ type: CambiarEstadoDto })
  cambiarEstado(@Param('id') id: string, @Body() estadoDto: CambiarEstadoDto) {
    return this.usuariosService.cambiarEstado(id, estadoDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(RolesUsuarioEnum.ADMINISTRADOR, RolesUsuarioEnum.SUPER_ADMINISTRADOR)
  @ApiOperation({
    summary: 'Eliminar usuario',
    description: 'Elimina un usuario (borrado lógico)',
  })
  @ApiResponse({ status: 200, description: 'Usuario eliminado correctamente' })
  @ApiResponse({ status: 404, description: 'Usuario no encontrado' })
  @ApiParam({ name: 'id', description: 'ID del usuario a eliminar' })
  remove(@Param('id') id: string) {
    return this.usuariosService.remove(id);
  }

  @Patch(':id/cambiar-password')
  @UseGuards(JwtAuthGuard, OwnerOrAdminGuard)
  @OwnerPolicy({ strategy: OwnerPolicyStrategy.USER_ID_PARAM, param: 'id' })
  @HttpCode(HttpStatus.OK)
  async cambiarPassword(
    @Param('id') id: string,
    @Body() cambiarPasswordDto: CambiarPasswordDto,
  ) {
    const result = await this.usuariosService.cambiarPassword(
      id,
      cambiarPasswordDto,
    );
    return {
      success: true,
      usuario: result.usuario,
      message: 'Password actualizado exitosamente',
    };
  }

  @Post(':id/validar-password')
  @UseGuards(JwtAuthGuard, OwnerOrAdminGuard)
  @OwnerPolicy({ strategy: OwnerPolicyStrategy.USER_ID_PARAM, param: 'id' })
  @HttpCode(HttpStatus.OK)
  async validarPassword(
    @Param('id') id: string,
    @Body() validarPasswordDto: ValidarPasswordDto,
  ) {
    await this.usuariosService.validarPassword(id, validarPasswordDto.password);
    return {
      success: true,
      message: 'Contraseña válida',
    };
  }
}
