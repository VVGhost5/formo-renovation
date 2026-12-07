/**
 * Public timing promises. Form replies and work estimates use these
 * everywhere, including copy that still says the old timing in Sanity.
 */

/** Reply to a form, callback request, or similar message. */
export const FORM_RESPONSE_WITHIN = '24 hours'

/** Written work estimate / detailed quote. */
export const WORK_ESTIMATE_WITHIN = '72 hours'

export const FORM_RESPONSE_PROMISE = `We'll get back to you within ${FORM_RESPONSE_WITHIN}.`
export const FORM_RESPONSE_NOTE = `Response within ${FORM_RESPONSE_WITHIN}`
export const WORK_ESTIMATE_CARD = `Get a detailed quote within ${WORK_ESTIMATE_WITHIN}`

const LEGACY_WORK_ESTIMATE_COPY: Record<string, string> = {
	'A detailed, itemised estimate with timeline, materials and full cost breakdown. No hidden fees.':
		`A detailed, itemised estimate with timeline, materials and full cost breakdown, delivered within ${WORK_ESTIMATE_WITHIN}. No hidden fees.`,
	'Review materials, labour and timing before agreeing on the work and signing a contract.':
		`Review materials, labour and timing before agreeing on the work and signing a contract. The written estimate is ready within ${WORK_ESTIMATE_WITHIN}.`,
}

export function alignFormResponseCopy(text: string): string {
	return text.replace(/\b(?:one|1)\s+business\s+days?\b/gi, FORM_RESPONSE_WITHIN)
}

export function alignWorkEstimateCopy(text: string): string {
	const upgraded = LEGACY_WORK_ESTIMATE_COPY[text.trim()] ?? text
	return upgraded
		.replace(/\b(?:two|2)\s+business\s+days?\b/gi, WORK_ESTIMATE_WITHIN)
		.replace(/\b48\s+hours\b/gi, WORK_ESTIMATE_WITHIN)
}

export function alignTimingCopy(text: string): string {
	return alignFormResponseCopy(alignWorkEstimateCopy(text))
}
