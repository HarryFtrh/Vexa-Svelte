export interface TelemetryConfig {
  dsn?: string;
  environment?: string;
  release?: string;
  tracesSampleRate?: number;
}

/**
 * Lazy-initialize Sentry browser error tracking only when a DSN is configured.
 * Adds 0 kB to the initial bundle when disabled.
 */
export async function initErrorTracking(config: TelemetryConfig): Promise<boolean> {
  if (!config.dsn) return false;
  const Sentry = await import('@sentry/browser');
  Sentry.init({
    dsn: config.dsn,
    environment: config.environment ?? 'production',
    release: config.release,
    tracesSampleRate: config.tracesSampleRate ?? 0.1
  });
  return true;
}
