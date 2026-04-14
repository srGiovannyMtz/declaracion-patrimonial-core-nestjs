import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.get<string[]>('roles', context.getHandler());
    if (!roles) return true;

    const { user } = context.switchToHttp().getRequest();
    const userRoles = Array.isArray(user?.roles) ? user.roles : [];

    return roles.some((requiredRole) =>
      userRoles.some((currentRole: string | { clave?: string }) => {
        if (typeof currentRole === 'string') {
          return currentRole === requiredRole;
        }

        return currentRole?.clave === requiredRole;
      }),
    );
  }
}
