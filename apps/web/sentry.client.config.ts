import * as Sentry from "@sentry/astro";

// Errors only: Session Replay and tracing watch every DOM change and navigation, which made
// scrolling stutter on mid-range phones, and leaving them out also drops them from the bundle.
Sentry.init({
  dsn: import.meta.env.PUBLIC_SENTRY_DSN,
  environment: import.meta.env.PUBLIC_VERCEL_ENV,
  release: import.meta.env.PUBLIC_VERCEL_GIT_COMMIT_SHA,
});
