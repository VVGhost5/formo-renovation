import * as Sentry from "@sentry/cloudflare";
import handler from "@astrojs/cloudflare/entrypoints/server";

type WorkerEnv = {
  SENTRY_DSN?: string;
  SENTRY_ENVIRONMENT?: string;
  /** Injected by the CF_VERSION_METADATA binding in wrangler.jsonc */
  CF_VERSION_METADATA?: { id?: string; tag?: string; timestamp?: string };
};

export default Sentry.withSentry((env: WorkerEnv) => {
  const isProd = env.SENTRY_ENVIRONMENT
    ? env.SENTRY_ENVIRONMENT === "production"
    : import.meta.env.PROD;

  // Surface the Cloudflare deploy version in every Sentry event so alerts
  // show which deployment introduced the error.
  const release = env.CF_VERSION_METADATA?.id ?? undefined;

  return {
    dsn: env.SENTRY_DSN,
    environment: env.SENTRY_ENVIRONMENT ?? (isProd ? "production" : "development"),
    // Capture every trace locally. Production stays at 10%.
    tracesSampleRate: isProd ? 0.1 : 1.0,
    ...(release ? { release } : {}),
  };
}, handler);
