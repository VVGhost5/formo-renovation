import * as Sentry from "@sentry/astro";

const isProd = import.meta.env.PROD;

Sentry.init({
  dsn: import.meta.env.PUBLIC_SENTRY_DSN,

  integrations: [
    Sentry.browserTracingIntegration(),
    Sentry.replayIntegration(),
  ],

  environment: isProd ? "production" : "development",
  // Capture every trace locally. Production stays at 10%.
  tracesSampleRate: isProd ? 0.1 : 1.0,
  // Replay every local session so a test error has a recording.
  // Production records 10% of sessions, and every session that hits an error.
  replaysSessionSampleRate: isProd ? 0.1 : 1.0,
  replaysOnErrorSampleRate: 1.0,
});
