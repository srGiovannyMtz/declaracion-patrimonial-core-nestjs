import { SetMetadata } from '@nestjs/common';

export const OWNER_POLICY_KEY = 'owner_policy';

export enum OwnerPolicyStrategy {
  USER_ID_PARAM = 'USER_ID_PARAM',
  NUM_EMPLEADO_PARAM = 'NUM_EMPLEADO_PARAM',
  DECLARACION_ID_PARAM = 'DECLARACION_ID_PARAM',
  DECLARACION_ID_BODY = 'DECLARACION_ID_BODY',
  MEDIA_ID_PARAM = 'MEDIA_ID_PARAM',
  DECLARACION_AND_USUARIO_PARAMS = 'DECLARACION_AND_USUARIO_PARAMS',
}

type UserIdParamPolicy = {
  strategy: OwnerPolicyStrategy.USER_ID_PARAM;
  param: string;
};

type NumEmpleadoParamPolicy = {
  strategy: OwnerPolicyStrategy.NUM_EMPLEADO_PARAM;
  param: string;
};

type DeclaracionIdParamPolicy = {
  strategy: OwnerPolicyStrategy.DECLARACION_ID_PARAM;
  param: string;
};

type DeclaracionIdBodyPolicy = {
  strategy: OwnerPolicyStrategy.DECLARACION_ID_BODY;
  field: string;
};

type MediaIdParamPolicy = {
  strategy: OwnerPolicyStrategy.MEDIA_ID_PARAM;
  param: string;
};

type DeclaracionAndUsuarioParamsPolicy = {
  strategy: OwnerPolicyStrategy.DECLARACION_AND_USUARIO_PARAMS;
  declaracionIdParam: string;
  usuarioIdParam: string;
};

export type OwnerPolicyMetadata =
  | UserIdParamPolicy
  | NumEmpleadoParamPolicy
  | DeclaracionIdParamPolicy
  | DeclaracionIdBodyPolicy
  | MediaIdParamPolicy
  | DeclaracionAndUsuarioParamsPolicy;

export const OwnerPolicy = (policy: OwnerPolicyMetadata) =>
  SetMetadata(OWNER_POLICY_KEY, policy);
