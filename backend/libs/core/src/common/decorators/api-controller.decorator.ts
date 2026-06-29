import { Controller, ControllerOptions } from '@nestjs/common';

export enum ApiClient {
  WEB = 'web',
  MOBILE = 'mobile',
}

export function ApiController(  client: ApiClient,path?: string, version: string | string[] = '1',  options?: Omit<ControllerOptions, 'path' | 'version'>): ClassDecorator {
     const fullPath = path ? `api/${client}/${path}` : `api/${client}`;
    return Controller({ ...options, path: fullPath, version });
}