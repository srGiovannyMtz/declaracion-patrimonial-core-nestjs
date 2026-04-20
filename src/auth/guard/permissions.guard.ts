import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const permissions = this.reflector.get<string[]>(
      'permissions',
      context.getHandler(),
    );
    if (!permissions) return true;

    const { user } = context.switchToHttp().getRequest();
    const userPermissions = Array.isArray(user?.permissions)
      ? user.permissions
      : [];

    return permissions.every((requiredPermission) =>
      userPermissions.some((currentPermission: string | { clave?: string }) => {
        if (typeof currentPermission === 'string') {
          return currentPermission === requiredPermission;
        }

        return currentPermission?.clave === requiredPermission;
      }),
    );
  }
}
