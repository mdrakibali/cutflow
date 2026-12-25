export const API_V1_PREFIX = '/api/v1';
export const HEALTH_ROUTE = '/health';
export const HEALTH_PATH = `${API_V1_PREFIX}${HEALTH_ROUTE}`;

export type HealthResponse = {
  status: 'ok';
  service: 'cutflow-api';
};

export function isHealthResponse(value: unknown): value is HealthResponse {
  return (
    typeof value === 'object' &&
    value !== null &&
    'status' in value &&
    value.status === 'ok' &&
    'service' in value &&
    value.service === 'cutflow-api'
  );
}
