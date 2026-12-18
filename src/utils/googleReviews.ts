/**
 * Google Places API (New) helpers for fetching and caching reviews.
 *
 * Places returns at most five reviews. The full list stays on Google.
 *
 * Required Worker secrets (`wrangler secret put`):
 *   GOOGLE_PLACES_API_KEY  — API key restricted to Places API (New)
 *   GOOGLE_PLACE_ID        — Place ID (format: ChIJ…)
 */

export interface GoogleReview {
	authorName: string
	authorPhotoUrl: string | null
	rating: number
	text: string
	relativeTimeDescription: string
}

export interface GoogleReviewsCache {
	reviews: GoogleReview[]
	rating: number
	totalCount: number
	fetchedAt: string
}

export interface GooglePlacesEnv {
	GOOGLE_PLACES_API_KEY?: string
	GOOGLE_PLACE_ID?: string
}

/** KV key used to store the cached reviews JSON */
export const REVIEWS_KV_KEY = 'google_reviews_v2'

/** Places responded with a non-OK status. Message is status-only so it is safe to report. */
export class PlacesApiError extends Error {
	readonly upstreamStatus: number

	constructor(status: number) {
		super(`Google Places API error ${status}`)
		this.name = 'PlacesApiError'
		this.upstreamStatus = status
	}
}

/**
 * Formo Renovations on Google. Public Place ID, resolved from the
 * g.page review link. A Worker secret can override it.
 */
export const DEFAULT_PLACE_ID = 'ChIJGYPDDJ88j28RBeZutjvMPmo'

/** Use a ChIJ Place ID from the environment, otherwise the Formo listing. */
export function resolvePlaceId(value?: string): string {
	const trimmed = value?.trim() ?? ''
	return trimmed.startsWith('ChIJ') ? trimmed : DEFAULT_PLACE_ID
}

/**
 * Fetch the latest reviews from the Google Places API (New).
 * Throws on network or API errors so the caller can keep the previous cache.
 */
export async function fetchFromPlacesAPI(placeId: string, apiKey: string): Promise<GoogleReviewsCache> {
	const url = `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`

	const res = await fetch(url, {
		headers: {
			'X-Goog-Api-Key': apiKey,
			'X-Goog-FieldMask': 'reviews,rating,userRatingCount',
			'Accept-Language': 'en',
		},
	})

	if (!res.ok) {
		throw new PlacesApiError(res.status)
	}

	const data = (await res.json()) as {
		reviews?: Array<{
			authorAttribution?: { displayName?: string; photoUri?: string }
			rating?: number
			text?: { text?: string }
			originalText?: { text?: string }
			relativePublishTimeDescription?: string
		}>
		rating?: number
		userRatingCount?: number
	}

	const reviews: GoogleReview[] = (data.reviews ?? []).map((review) => ({
		authorName: review.authorAttribution?.displayName?.trim() || 'A Google user',
		authorPhotoUrl: review.authorAttribution?.photoUri ?? null,
		rating: review.rating ?? 5,
		text: review.originalText?.text?.trim() || review.text?.text?.trim() || '',
		relativeTimeDescription: review.relativePublishTimeDescription ?? '',
	})).filter((review) => review.text)

	return {
		reviews,
		rating: data.rating ?? 0,
		totalCount: data.userRatingCount ?? reviews.length,
		fetchedAt: new Date().toISOString(),
	}
}
