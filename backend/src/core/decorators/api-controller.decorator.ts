import { Controller, ControllerOptions } from '@nestjs/common';

export function ApiController(
  path?: string,
  options?: ControllerOptions,
): ClassDecorator {
  const fullPath = path ? `api/v1/${path}` : 'api/v1';
  return Controller({ ...(options || {}), path: fullPath });
}
