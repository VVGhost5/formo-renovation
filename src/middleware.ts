import { defineMiddleware } from 'astro:middleware';
import { reportHttpError } from './utils/monitoring';

const CANONICAL_HOST = 'formorenovations.com';

export const onRequest = defineMiddleware(async (context, next) => {
	const { hostname, pathname, search } = context.url;

	if (hostname === `www.${CANONICAL_HOST}`) {
		return Response.redirect(`https://${CANONICAL_HOST}${pathname}${search}`, 301);
	}

	const response = await next();

	// Safety net: if any /api/* route returns a 4xx/5xx without having already
	// called reportHttpError itself (via context.locals.sentryErrorReported),
	// report the bare status so it still appears in Sentry.
	if (
		pathname.startsWith('/api/') &&
		response.status >= 400 &&
		!context.locals.sentryErrorReported
	) {
		reportHttpError({
			status: response.status,
			stage: 'unknown',
			route: pathname,
			reason: `Unhandled HTTP ${response.status} from ${pathname}`,
		});
	}

	return response;
});
