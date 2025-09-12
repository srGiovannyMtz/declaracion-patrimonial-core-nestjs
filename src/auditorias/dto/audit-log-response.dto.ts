export class AuditLogResponseDto {
  id: number;
  usuario: string;
  ip: string;
  user_agent: string;
  endpoint: string;
  method: string;
  params: any;
  status_code: number;
  response_time: number;
  timestamp: Date;
  consulta: string;
}