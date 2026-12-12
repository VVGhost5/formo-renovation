export const prerender = false

import type { APIRoute } from 'astro'
import { env as workerEnv } from 'cloudflare:workers'
import { createClient } from '@sanity/client'
import {
  isRequired,
  isValidEmail,
  validateOptionalMessage,
  validateOptionalPropertyAddress,
  validatePhoneField,
  normalizeVehicleYear,
  validateVehicleLockoutFields,
} from '../../utils/formValidation'
import { reportHttpError } from '../../utils/monitoring'

const FORM_TYPE_LABELS: Record<string, string> = {
  'request-call': '01 · Request a Free Estimate',
  'request-consultation': '02 · Send Us a Message',
  'request-message-response': '03 · Quick Contact (Sidebar)',
  'request-doors-estimate': '04 · Door Estimate',
  'request-vehicle-lockout': 'Vehicle Lockout — New Request',
}

function submissionTimestamp(date = new Date()): string {
  const formatted = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Vancouver',
    dateStyle: 'medium',
    timeStyle: 'medium',
  }).format(date)
  return `${formatted} PT`
}

function generateRequestId(): string {
  const now = new Date()
  const date = now.toISOString().slice(0, 10).replace(/-/g, '')
  const rand = Math.floor(Math.random() * 0xffff)
    .toString(16)
    .toUpperCase()
    .padStart(4, '0')
  return `FR-${date}-${rand}`
}

function buildEmailHtml(fields: Record<string, string>, requestId: string, formType: string): string {
  const label = FORM_TYPE_LABELS[formType] ?? formType
  const timestamp = new Date().toLocaleString('en-CA', {
    timeZone: 'America/Vancouver',
    dateStyle: 'long',
    timeStyle: 'short',
  })

  const emailLabels: Record<string, string> = {
    propertyAddress: 'Property Address',
  }

  const fieldRows = Object.entries(fields)
    .filter(([, v]) => v && v.trim())
    .map(
      ([k, v]) => {
        const fieldLabel = emailLabels[k] ?? k
        return `
      <tr>
        <td style="padding:10px 16px;font-size:13px;color:#888;font-weight:600;text-transform:uppercase;letter-spacing:.06em;white-space:nowrap;border-bottom:1px solid #f0f0f0;width:160px;vertical-align:top;">${fieldLabel}</td>
        <td style="padding:10px 16px;font-size:14px;color:#1a1a1a;border-bottom:1px solid #f0f0f0;vertical-align:top;word-break:break-word;">${v.replace(/\n/g, '<br>')}</td>
      </tr>`
      },
    )
    .join('')

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>New Inquiry — Formo Renovations</title>
</head>
<body style="margin:0;padding:0;background:#f5f5f3;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f3;padding:32px 16px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">

          <!-- Header -->
          <tr>
            <td style="background:#1a1a1a;border-radius:12px 12px 0 0;padding:28px 32px;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td>
                    <div style="font-size:11px;color:#888;letter-spacing:.12em;text-transform:uppercase;margin-bottom:6px;">Formo Renovations</div>
                    <div style="font-size:22px;font-weight:700;color:#fff;">New Inquiry Received</div>
                  </td>
                  <td align="right" style="vertical-align:top;">
                    <div style="display:inline-block;background:#2a2a2a;border:1px solid #333;border-radius:6px;padding:6px 12px;font-size:12px;color:#ccc;font-family:monospace;">${requestId}</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Form type badge -->
          <tr>
            <td style="background:#c8a96e;padding:10px 32px;">
              <span style="font-size:12px;font-weight:700;color:#1a1a1a;letter-spacing:.08em;text-transform:uppercase;">${label}</span>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="background:#fff;border-radius:0 0 12px 12px;padding:0;">
              <table width="100%" cellpadding="0" cellspacing="0">
                ${fieldRows}
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:20px 0 0;text-align:center;">
              <p style="margin:0;font-size:12px;color:#aaa;">Submitted on ${timestamp} (Pacific Time)</p>
              <p style="margin:6px 0 0;font-size:12px;color:#aaa;">Formo Renovations · Victoria &amp; Vancouver Island, BC</p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}

function validateSubmission(formType: string, fields: Record<string, string>): string | null {
  const name = fields.Name ?? ''
  const email = fields.Email ?? fields['Email Address'] ?? ''
  const phone = fields.Phone ?? ''
  const message = fields.Message ?? ''

  const messageError = validateOptionalMessage(message)
  if (messageError) return messageError

  const addressError = validateOptionalPropertyAddress(fields.propertyAddress ?? '')
  if (addressError) return addressError

  if (formType === 'request-call') {
    if (!isRequired(name)) return 'Name is required'
    const phoneError = validatePhoneField(phone)
    if (phoneError) return phoneError
    if (!isRequired(email) || !isValidEmail(email)) return 'Valid email is required'
    return null
  }

  if (formType === 'request-consultation') {
    if (!isRequired(name)) return 'Name is required'
    if (!isRequired(email) || !isValidEmail(email)) return 'Valid email is required'
    const phoneError = validatePhoneField(phone)
    if (phoneError) return phoneError
    return null
  }

  if (formType === 'request-doors-estimate') {
    if (!isRequired(name)) return 'Name is required'
    if (!isRequired(email) || !isValidEmail(email)) return 'Valid email is required'
    const phoneError = validatePhoneField(phone)
    if (phoneError) return phoneError
    if (!isRequired(fields.Service ?? '')) return 'Service is required'
    return null
  }

  if (formType === 'request-message-response') {
    if (!isRequired(name)) return 'Name is required'
    if (!isRequired(email) || !isValidEmail(email)) return 'Valid email is required'
    const phoneError = validatePhoneField(phone)
    if (phoneError) return phoneError
    return null
  }

  if (formType === 'request-vehicle-lockout') {
    const errors = validateVehicleLockoutFields({
      name,
      phone,
      location: fields['Your car location'] ?? '',
      vehicleMakeModel: fields['Vehicle Make & Model'] ?? '',
      comment: fields.Comment ?? '',
      authorized: (fields['Authorized to Access'] ?? '').toLowerCase() === 'confirmed',
    })
    return Object.values(errors)[0] ?? null
  }

  return 'Unknown form type'
}

async function getNotificationEmail(): Promise<string> {
  try {
    const client = createClient({
      projectId: '9g3zb5ng',
      dataset: 'production',
      apiVersion: '2024-01-01',
      useCdn: false,
    })
    const doc = await client.fetch<{ notificationEmail?: string }>(
      `*[_id == "siteSettings"][0]{ notificationEmail }`,
    )
    return doc?.notificationEmail?.trim() || ''
  } catch {
    return ''
  }
}

type PhotoAttachment = { content: string; name: string }

function validatePhotos(raw: unknown): PhotoAttachment[] | string {
  if (raw === undefined || raw === null) return []
  if (!Array.isArray(raw)) return 'Photos must be an array'
  if (raw.length > 5) return 'Too many photos (max 5)'
  for (const item of raw) {
    if (typeof item !== 'object' || item === null) return 'Invalid photo entry'
    const { content, name } = item as Record<string, unknown>
    if (typeof content !== 'string' || !content) return 'Each photo must have a base64 content string'
    if (typeof name !== 'string' || !name) return 'Each photo must have a name'
    // Rough size check: Base64 ~= 4/3 of original; 5 MB → ~6.9 MB Base64 ≈ 7_300_000 chars
    if (content.length > 7_400_000) return `Photo "${name}" is too large (max 5 MB)`
  }
  return raw as PhotoAttachment[]
}

export const POST: APIRoute = async ({ request, locals }) => {
  // Helper: report to Sentry and mark locals so the middleware safety net
  // does not double-report the same error.
  function report(ctx: Parameters<typeof reportHttpError>[0]) {
    locals.sentryErrorReported = true
    reportHttpError(ctx)
  }

  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    report({ status: 400, stage: 'parse', reason: 'Invalid JSON in request body' })
    return new Response(JSON.stringify({ ok: false, error: 'Invalid JSON' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  // Extract photos before the string-fields loop
  const photosRaw = body.photos
  delete body.photos

  const photosResult = validatePhotos(photosRaw)
  if (typeof photosResult === 'string') {
    report({ status: 400, stage: 'validation', reason: photosResult })
    return new Response(JSON.stringify({ ok: false, error: photosResult }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    })
  }
  const photos: PhotoAttachment[] = photosResult

  const { formType, ...clientFields } = body as Record<string, string>
  delete clientFields.Timestamp
  delete clientFields.timestamp
  const rawFields = Object.fromEntries(
    Object.entries(clientFields).map(([key, value]) => [
      key,
      typeof value === 'string' ? value.trim() : String(value ?? '').trim(),
    ]),
  )

  if (!formType || !FORM_TYPE_LABELS[formType]) {
    report({
      status: 400,
      stage: 'validation',
      formType: typeof formType === 'string' ? formType : 'unknown',
      reason: 'Unknown form type',
    })
    return new Response(JSON.stringify({ ok: false, error: 'Unknown form type' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  if (formType === 'request-vehicle-lockout') {
    const year = normalizeVehicleYear(rawFields['Vehicle Year'] ?? '')
    if (year) rawFields['Vehicle Year'] = year
    else delete rawFields['Vehicle Year']
  }

  const validationError = validateSubmission(formType, rawFields)
  if (validationError) {
    report({
      status: 400,
      stage: 'validation',
      formType,
      reason: validationError,
      failedFields: Object.keys(rawFields).filter((k) => !rawFields[k]),
    })
    return new Response(JSON.stringify({ ok: false, error: validationError }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  // Dev deployment: never send real emails. Validation above still runs so the
  // forms can be exercised end to end. SITE_ENV is only set on the dev Worker.
  if (workerEnv.SITE_ENV === 'dev' || import.meta.env.PUBLIC_SITE_ENV === 'dev') {
    const requestId = `DEV-${generateRequestId()}`
    console.log('[contact] dev site: skipping Brevo', { formType, requestId })
    return new Response(JSON.stringify({ ok: true, requestId, dev: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const apiKey = workerEnv.BREVO_API_KEY || import.meta.env.BREVO_API_KEY
  const senderEmail = workerEnv.BREVO_SENDER_EMAIL || import.meta.env.BREVO_SENDER_EMAIL

  if (!apiKey || !senderEmail) {
    console.error('[contact] BREVO_API_KEY or BREVO_SENDER_EMAIL env vars missing')
    report({
      status: 500,
      stage: 'config',
      formType,
      reason: 'BREVO_API_KEY or BREVO_SENDER_EMAIL env vars missing',
    })
    return new Response(JSON.stringify({ ok: false, error: 'Mail service not configured' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const notificationEmail = await getNotificationEmail()
  if (!notificationEmail) {
    console.error('[contact] notificationEmail not set in Sanity siteSettings')
    report({
      status: 500,
      stage: 'recipient',
      formType,
      reason: 'notificationEmail not set in Sanity siteSettings',
    })
    return new Response(JSON.stringify({ ok: false, error: 'Recipient not configured' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const requestId = generateRequestId()
  const label = FORM_TYPE_LABELS[formType]
  const fields = {
    ...rawFields,
    Timestamp: submissionTimestamp(),
  }
  const html = buildEmailHtml(fields, requestId, formType)

  try {
    const brevoPayload: Record<string, unknown> = {
      sender: { name: 'Formo Renovations', email: senderEmail },
      to: [{ email: notificationEmail }],
      subject: formType === 'request-vehicle-lockout'
        ? `[${requestId}] Vehicle Lockout — New Request`
        : `[${requestId}] New Inquiry — ${label}`,
      htmlContent: html,
    }

    if (photos.length > 0) {
      brevoPayload.attachment = photos.map((p) => ({
        content: p.content,
        name: p.name,
      }))
    }

    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': apiKey,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(brevoPayload),
    })

    if (!res.ok) {
      const errText = await res.text()
      console.error('[contact] Brevo API error:', res.status, errText)
      report({
        status: 500,
        stage: 'brevo',
        formType,
        requestId,
        upstreamStatus: res.status,
        reason: 'Brevo API returned a non-OK response',
      })
      return new Response(
        JSON.stringify({ ok: false, error: 'Failed to send email' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } },
      )
    }

    return new Response(JSON.stringify({ ok: true, requestId }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err)
    console.error('[contact] Fetch error:', detail)
    report({
      status: 500,
      stage: 'network',
      formType,
      requestId,
      reason: 'fetch to Brevo threw an exception',
    })
    return new Response(
      JSON.stringify({ ok: false, error: 'Failed to send email' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } },
    )
  }
}
