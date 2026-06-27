import { Controller, ControllerOptions } from '@nestjs/common';

export function ApiController(
  path?: string,
  options?: ControllerOptions,
): ClassDecorator {
  const fullPath = path ? `api/${path}` : 'api';
  return Controller({ ...(options || {}), path: fullPath });
}
