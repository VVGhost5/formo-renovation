export const FORM_PRIVACY_LINK_LABEL = 'Privacy Policy'

export const DEFAULT_FORM_PRIVACY_NOTICE =
	'We never share your details. By submitting, you agree to our Privacy Policy.'

export type FormPrivacyNoticeParts = {
	before: string
	link: string
	after: string
}

/** Split the shared notice so the words “Privacy Policy” can be a link. */
export function splitFormPrivacyNotice(text?: string | null): FormPrivacyNoticeParts {
	const value = text?.trim() || DEFAULT_FORM_PRIVACY_NOTICE
	const index = value.indexOf(FORM_PRIVACY_LINK_LABEL)
	if (index === -1) {
		const spacer = /\s$/.test(value) ? '' : ' '
		return {before: `${value}${spacer}`, link: FORM_PRIVACY_LINK_LABEL, after: '.'}
	}
	return {
		before: value.slice(0, index),
		link: FORM_PRIVACY_LINK_LABEL,
		after: value.slice(index + FORM_PRIVACY_LINK_LABEL.length),
	}
}
