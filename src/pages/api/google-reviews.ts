export const prerender = false

import type { APIRoute } from 'astro'
import { env as workerEnv } from 'cloudflare:workers'
import { reportHttpError } from '../../utils/monitoring'
import { fetchFromPlacesAPI, PlacesApiError, resolvePlaceId, REVIEWS_KV_KEY, type GooglePlacesEnv, type GoogleReviewsCache } from '../../utils/googleReviews'

const ROUTE = '/api/google-reviews'

type WorkerEnvWithBindings = GooglePlacesEnv &
	typeof workerEnv & {
		GOOGLE_REVIEWS_KV?: KVNamespace
	}

function emptyReviews(): GoogleReviewsCache {
	return { reviews: [], rating: 0, totalCount: 0, fetchedAt: new Date().toISOString() }
}

function report(stage: 'config' | 'kv' | 'places', reason: string, upstreamStatus?: number) {
	reportHttpError({
		status: stage === 'places' ? 502 : 500,
		stage,
		route: ROUTE,
		upstreamStatus,
		reason,
	})
}

export const GET: APIRoute = async () => {
	const env = workerEnv as WorkerEnvWithBindings

	if (env.GOOGLE_REVIEWS_KV) {
		try {
			const cached = await env.GOOGLE_REVIEWS_KV.get(REVIEWS_KV_KEY)
			if (cached) {
				return new Response(cached, {
					headers: {
						'Content-Type': 'application/json',
						'Cache-Control': 'public, max-age=3600',
						'X-Reviews-Source': 'kv-cache',
					},
				})
			}
		} catch (err) {
			console.warn('[google-reviews] KV read failed, falling back to Places API:', err)
			report('kv', 'KV read failed')
		}
	}

	const fromProcess = (name: string) => (typeof process === 'undefined' ? undefined : process.env[name])
	const apiKey = env.GOOGLE_PLACES_API_KEY?.trim() || fromProcess('GOOGLE_PLACES_API_KEY')?.trim()
	const placeId = resolvePlaceId(env.GOOGLE_PLACE_ID || fromProcess('GOOGLE_PLACE_ID'))
	if (!apiKey) {
		report('config', 'GOOGLE_PLACES_API_KEY is not set')
		return new Response(JSON.stringify(emptyReviews()), {
			status: 200,
			headers: { 'Content-Type': 'application/json', 'X-Reviews-Source': 'empty-fallback' },
		})
	}

	try {
		const data = await fetchFromPlacesAPI(placeId, apiKey)

		if (env.GOOGLE_REVIEWS_KV) {
			try {
				await env.GOOGLE_REVIEWS_KV.put(REVIEWS_KV_KEY, JSON.stringify(data), {
					expirationTtl: 172800,
				})
			} catch (err) {
				console.warn('[google-reviews] KV write failed:', err)
				report('kv', 'KV write failed')
			}
		}

		return new Response(JSON.stringify(data), {
			headers: {
				'Content-Type': 'application/json',
				'Cache-Control': 'public, max-age=3600',
				'X-Reviews-Source': 'places-api',
			},
		})
	} catch (err) {
		const upstreamStatus = err instanceof PlacesApiError ? err.upstreamStatus : undefined
		console.error('[google-reviews] Places API fetch failed:', upstreamStatus ?? err)
		report('places', upstreamStatus ? `Google Places API HTTP ${upstreamStatus}` : 'Google Places request failed', upstreamStatus)
		return new Response(JSON.stringify(emptyReviews()), {
			status: 200,
			headers: { 'Content-Type': 'application/json', 'X-Reviews-Source': 'error-fallback' },
		})
	}
}
