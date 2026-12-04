import * as Sentry from "@sentry/astro";

const isProd = import.meta.env.PROD && import.meta.env.PUBLIC_SENTRY_ENVIRONMENT !== "dev";

Sentry.init({
  dsn: import.meta.env.PUBLIC_SENTRY_DSN,

  integrations: [
    Sentry.browserTracingIntegration(),
    Sentry.replayIntegration(),
    // Capture browser-side 5xx failures on /api/* routes — covers edge-level
    // errors and Worker crashes that happen before server Sentry initialises.
    // Limited to 5xx only so 4xx are not double-counted with server events.
    // Does NOT capture request/response bodies (default: false).
    Sentry.httpClientIntegration({
      failedRequestStatusCodes: [[500, 599]],
      failedRequestTargets: [/\/api\//],
    }),
  ],

  environment: import.meta.env.PUBLIC_SENTRY_ENVIRONMENT ?? (isProd ? "production" : "development"),
  // Capture every trace locally. Production stays at 10%.
  tracesSampleRate: isProd ? 0.1 : 1.0,
  // Replay every local session so a test error has a recording.
  // Production records 10% of sessions, and every session that hits an error.
  replaysSessionSampleRate: isProd ? 0.1 : 1.0,
  replaysOnErrorSampleRate: 1.0,
});
