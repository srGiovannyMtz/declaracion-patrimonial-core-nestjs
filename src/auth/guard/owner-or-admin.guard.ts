import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { Request } from 'express';
import { Connection, Types } from 'mongoose';
import { RolesUsuarioEnum } from 'src/_utils/enum/rolesUsuario.enum';
import {
  OWNER_POLICY_KEY,
  OwnerPolicyMetadata,
  OwnerPolicyStrategy,
} from '../decorators/owner-policy.decorator';

type AuthenticatedUser = {
  id?: string;
  num_empleado?: string;
  roles?: Array<string | { clave?: string }>;
};

type AuthenticatedRequest = Request & {
  user?: AuthenticatedUser;
};

@Injectable()
export class OwnerOrAdminGuard implements CanActivate {
  constructor(@InjectConnection() private readonly db: Connection) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const policy = this.getPolicyMetadata(context);

    if (!policy) {
      return true;
    }

    const user = request.user;

    if (!user?.id) {
      throw new ForbiddenException(
        'No se pudo identificar al usuario autenticado',
      );
    }

    const isAdmin = this.isAdmin(user.roles);

    if (
      this.allowAdminAccess() &&
      isAdmin &&
      policy.strategy !== OwnerPolicyStrategy.DECLARACION_AND_USUARIO_PARAMS
    ) {
      return true;
    }

    switch (policy.strategy) {
      case OwnerPolicyStrategy.USER_ID_PARAM: {
        const paramUserId = this.normalizeRouteParam(
          request.params?.[policy.param],
        );
        this.assertObjectId(paramUserId, `Parámetro ${policy.param} no válido`);
        this.assertOwnerByUserId(paramUserId, user.id);
        return true;
      }

      case OwnerPolicyStrategy.NUM_EMPLEADO_PARAM: {
        const paramNumEmpleado = this.normalizeRouteParam(
          request.params?.[policy.param],
        );

        if (!paramNumEmpleado) {
          throw new ForbiddenException(
            `Parámetro ${policy.param} no proporcionado`,
          );
        }

        if (!user.num_empleado || user.num_empleado !== paramNumEmpleado) {
          throw new ForbiddenException(
            'No tienes permisos para acceder a recursos de otro usuario',
          );
        }

        return true;
      }

      case OwnerPolicyStrategy.DECLARACION_ID_PARAM: {
        const declaracionId = this.normalizeRouteParam(
          request.params?.[policy.param],
        );
        this.assertObjectId(
          declaracionId,
          `Parámetro ${policy.param} no válido`,
        );
        const declaracionOwnerId =
          await this.findDeclaracionOwnerId(declaracionId);
        this.assertOwnerByUserId(declaracionOwnerId, user.id);
        return true;
      }

      case OwnerPolicyStrategy.DECLARACION_ID_BODY: {
        const declaracionId = request.body?.[policy.field];
        this.assertObjectId(
          declaracionId,
          `Campo ${policy.field} no válido`,
        );
        const declaracionOwnerId =
          await this.findDeclaracionOwnerId(declaracionId);
        this.assertOwnerByUserId(declaracionOwnerId, user.id);
        return true;
      }

      case OwnerPolicyStrategy.MEDIA_ID_PARAM: {
        const mediaId = this.normalizeRouteParam(
          request.params?.[policy.param],
        );
        this.assertObjectId(mediaId, `Parámetro ${policy.param} no válido`);
        const mediaOwnerId = await this.findMediaOwnerId(mediaId);
        this.assertOwnerByUserId(mediaOwnerId, user.id);
        return true;
      }

      case OwnerPolicyStrategy.DECLARACION_AND_USUARIO_PARAMS: {
        const declaracionId = this.normalizeRouteParam(
          request.params?.[policy.declaracionIdParam],
        );
        const usuarioId = this.normalizeRouteParam(
          request.params?.[policy.usuarioIdParam],
        );

        this.assertObjectId(
          declaracionId,
          `Parámetro ${policy.declaracionIdParam} no válido`,
        );
        this.assertObjectId(
          usuarioId,
          `Parámetro ${policy.usuarioIdParam} no válido`,
        );

        if (!isAdmin) {
          this.assertOwnerByUserId(usuarioId, user.id);
        }

        const declaracionOwnerId =
          await this.findDeclaracionOwnerId(declaracionId);

        if (!this.areSameObjectId(declaracionOwnerId, usuarioId)) {
          throw new ForbiddenException(
            'La declaración no pertenece al usuario indicado',
          );
        }

        return true;
      }

      default:
        return true;
    }
  }

  /** Express tipa `params` como `string | string[]` en rutas catch-all u otras variantes */
  private normalizeRouteParam(
    value: string | string[] | undefined,
  ): string | undefined {
    if (value === undefined) {
      return undefined;
    }
    return Array.isArray(value) ? value[0] : value;
  }

  private getPolicyMetadata(
    context: ExecutionContext,
  ): OwnerPolicyMetadata | undefined {
    return (
      Reflect.getMetadata(OWNER_POLICY_KEY, context.getHandler()) ??
      Reflect.getMetadata(OWNER_POLICY_KEY, context.getClass())
    );
  }

  private isAdmin(roles: AuthenticatedUser['roles']): boolean {
    if (!roles || !Array.isArray(roles)) {
      return false;
    }

    return roles.some((role) => {
      if (typeof role === 'string') {
        return (
          role === RolesUsuarioEnum.ADMINISTRADOR ||
          role === RolesUsuarioEnum.SUPER_ADMINISTRADOR ||
          role === 'ADMIN'
        );
      }

      return (
        role?.clave === RolesUsuarioEnum.ADMINISTRADOR ||
        role?.clave === RolesUsuarioEnum.SUPER_ADMINISTRADOR
      );
    });
  }

  private assertObjectId(
    value: string | undefined,
    errorMessage: string,
  ): asserts value is string {
    if (!value || !Types.ObjectId.isValid(value)) {
      throw new ForbiddenException(errorMessage);
    }
  }

  private assertOwnerByUserId(ownerId: string, userId: string): void {
    if (!this.areSameObjectId(ownerId, userId)) {
      throw new ForbiddenException(
        'No tienes permisos para acceder a recursos de otro usuario',
      );
    }
  }

  private areSameObjectId(
    a: string | Types.ObjectId,
    b: string | Types.ObjectId,
  ): boolean {
    if (!a || !b) {
      return false;
    }

    const aString = typeof a === 'string' ? a : a.toString();
    const bString = typeof b === 'string' ? b : b.toString();

    if (!Types.ObjectId.isValid(aString) || !Types.ObjectId.isValid(bString)) {
      return false;
    }

    return new Types.ObjectId(aString).equals(new Types.ObjectId(bString));
  }

  private async findDeclaracionOwnerId(declaracionId: string): Promise<string> {
    const declaracionModel = this.getRegisteredModel('declaraciones');
    const declaracion = (await declaracionModel
      .findById(declaracionId)
      .select('usuario')
      .lean()) as { usuario?: Types.ObjectId | string } | null;

    if (!declaracion) {
      throw new NotFoundException('Declaración no encontrada');
    }

    if (!declaracion.usuario) {
      throw new NotFoundException(
        'La declaración no tiene propietario asociado',
      );
    }

    return declaracion.usuario.toString();
  }

  private async findMediaOwnerId(mediaId: string): Promise<string> {
    const mediaModel = this.getRegisteredModel('Media', 'media');
    const media = (await mediaModel
      .findById(mediaId)
      .select('usuarioId')
      .lean()) as { usuarioId?: Types.ObjectId | string } | null;

    if (!media) {
      throw new NotFoundException('Archivo no encontrado');
    }

    if (!media.usuarioId) {
      throw new NotFoundException('El archivo no tiene propietario asociado');
    }

    return media.usuarioId.toString();
  }

  private getRegisteredModel(...names: string[]) {
    const models = this.db.models;

    for (const name of names) {
      const model = models[name];

      if (model) {
        return model;
      }
    }

    throw new InternalServerErrorException(
      `No se encontró un modelo registrado para: ${names.join(', ')}`,
    );
  }
}
