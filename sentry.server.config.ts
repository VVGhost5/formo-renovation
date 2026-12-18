import * as Sentry from "@sentry/cloudflare";
import handler from "@astrojs/cloudflare/entrypoints/server";
import { fetchFromPlacesAPI, PlacesApiError, resolvePlaceId, REVIEWS_KV_KEY, type GooglePlacesEnv } from "./src/utils/googleReviews";

type WorkerEnv = GooglePlacesEnv & {
  SENTRY_DSN?: string;
  SENTRY_ENVIRONMENT?: string;
  /** Injected by the CF_VERSION_METADATA binding in wrangler.jsonc */
  CF_VERSION_METADATA?: { id?: string; tag?: string; timestamp?: string };
  /** Cloudflare KV namespace for caching Google reviews */
  GOOGLE_REVIEWS_KV?: KVNamespace;
};

function markReviewsFailure(stage: "places" | "kv", upstreamStatus?: number) {
  const scope = Sentry.getCurrentScope();
  scope.setTag("http.route", "cron:google-reviews");
  scope.setTag("failure.stage", stage);
  scope.setTag("http.status_class", "5xx");
  scope.setFingerprint(["google-reviews", "cron", stage]);
  if (upstreamStatus !== undefined) {
    scope.setExtra("upstreamStatus", upstreamStatus);
    scope.setTag("http.status_code", String(upstreamStatus));
  }
}

export default Sentry.withSentry((env: WorkerEnv) => {
  const isProd = env.SENTRY_ENVIRONMENT
    ? env.SENTRY_ENVIRONMENT === "production"
    : import.meta.env.PROD;

  const release = env.CF_VERSION_METADATA?.id ?? undefined;

  return {
    dsn: env.SENTRY_DSN,
    environment: env.SENTRY_ENVIRONMENT ?? (isProd ? "production" : "development"),
    tracesSampleRate: isProd ? 0.1 : 1.0,
    ...(release ? { release } : {}),
  };
}, {
  /**
   * Normal HTTP requests — handled by Astro via Sentry-wrapped handler.
   */
  async fetch(req: Request, env: WorkerEnv, ctx: ExecutionContext): Promise<Response> {
    return handler.fetch(req, env, ctx);
  },

  /**
   * Scheduled cron trigger: 0 10 * * * (02:00 PST / 03:00 PDT).
   * Fetches Google Places reviews and stores them in KV so page visits
   * read the cache instead of calling Google.
   * Runs inside withSentry, so a thrown error is captured and the cron is marked failed.
   */
  async scheduled(_event: ScheduledEvent, env: WorkerEnv, _ctx: ExecutionContext): Promise<void> {
    const apiKey = env.GOOGLE_PLACES_API_KEY?.trim();
    const placeId = resolvePlaceId(env.GOOGLE_PLACE_ID);

    if (!env.GOOGLE_REVIEWS_KV || !apiKey) {
      Sentry.withScope((scope) => {
        scope.setLevel("warning");
        scope.setTag("http.route", "cron:google-reviews");
        scope.setTag("failure.stage", "config");
        scope.setFingerprint(["google-reviews", "cron", "config"]);
        Sentry.captureMessage("Scheduled Google reviews refresh skipped — missing KV binding or API key.");
      });
      console.warn("[google-reviews] Scheduled refresh skipped — missing KV binding or Places secrets.");
      return;
    }

    let data;
    try {
      data = await fetchFromPlacesAPI(placeId, apiKey);
    } catch (err) {
      console.error("[google-reviews] Scheduled refresh failed:", err instanceof PlacesApiError ? err.message : err);
      markReviewsFailure("places", err instanceof PlacesApiError ? err.upstreamStatus : undefined);
      if (err instanceof PlacesApiError) throw err;
      throw new Error("Google Places request failed", { cause: err });
    }

    try {
      // Cache for 48 hours; the cron refreshes every 24 h so there is always a valid entry.
      await env.GOOGLE_REVIEWS_KV.put(REVIEWS_KV_KEY, JSON.stringify(data), {
        expirationTtl: 172800,
      });
    } catch (err) {
      console.error("[google-reviews] Scheduled KV write failed:", err);
      markReviewsFailure("kv");
      throw new Error("Google reviews KV write failed", { cause: err });
    }

    console.info(`[google-reviews] Cached ${data.reviews.length} reviews (rating ${data.rating}, ${data.totalCount} total).`);
  },
});
