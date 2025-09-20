// Re-export generated SDK (functions/types)
export * from './generated';

// Minimal runtime configurator for @hey-api/openapi-ts generated client
export function configureApiClient(options: {
  baseUrl?: string;
  token?: string | (() => string | undefined | Promise<string | undefined>);
  headers?: Record<string, string>;
}) {
  // Lazy require to avoid import errors before codegen runs
  // Generated exports: client instance is defined in generated/client.gen
  // and used by SDK functions under generated/sdk.gen
  const { client } = require('./generated/client.gen');
  const cfg: any = {};
  if (options.baseUrl !== undefined) cfg.baseUrl = options.baseUrl;
  if (options.headers) cfg.headers = options.headers;
  if (options.token !== undefined) {
    cfg.auth = async () =>
      typeof options.token === 'function' ? await (options.token as any)() : (options.token as any);
  }
  client.setConfig(cfg);
}
