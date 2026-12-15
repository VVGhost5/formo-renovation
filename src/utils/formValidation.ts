export const PHONE_REGEX = /^\+1 \(\d{3}\) \d{3}-\d{4}$/
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export const MESSAGE_LIMIT = 1200
export const PROPERTY_ADDRESS_WORD_LIMIT = 100

export const MESSAGES = {
  required: 'This field is required.',
  name: 'Please enter your name.',
  email: 'Enter a valid email (e.g. john@example.com).',
  phone: 'Enter phone as +1 (XXX) XXX-XXXX.',
  phoneOrEmail: 'Enter a valid phone (+1 (XXX) XXX-XXXX) or email address.',
  project: 'Please tell us about your project.',
  service: 'Please select a service.',
  messageLimit: 'You have reached the 1,200 character limit.',
  propertyAddressLimit: 'You have reached the 100 word limit.',
  location: 'Please enter your car location.',
  vehicleMakeModel: 'Please enter the vehicle make and model.',
  authorization: 'Please confirm that you are authorized to access this vehicle.',
  phoneRequired: 'Please enter your phone number.',
} as const

export function isRequired(value: string): boolean {
  return value.trim().length > 0
}

export function isValidEmail(value: string): boolean {
  return EMAIL_REGEX.test(value.trim())
}

export function isValidPhone(value: string): boolean {
  return PHONE_REGEX.test(value.trim())
}

export function isValidPhoneOrEmail(value: string): boolean {
  const trimmed = value.trim()
  return isValidPhone(trimmed) || isValidEmail(trimmed)
}

export function validateOptionalMessage(value: string): string | null {
  const text = value.trim()
  if (!text) return null
  if (text.length > MESSAGE_LIMIT) return MESSAGES.messageLimit
  return null
}

export function countWords(value: string): number {
  const text = value.trim()
  if (!text) return 0
  return text.split(/\s+/).length
}

export function validateOptionalPropertyAddress(value: string): string | null {
  if (!value.trim()) return null
  if (countWords(value) > PROPERTY_ADDRESS_WORD_LIMIT) return MESSAGES.propertyAddressLimit
  return null
}

export function validatePhoneField(value: string): string | null {
  if (!isRequired(value)) return null
  if (!isValidPhone(value)) return MESSAGES.phone
  return null
}

export function validateEmailField(value: string): string | null {
  if (!isRequired(value)) return MESSAGES.required
  if (!isValidEmail(value)) return MESSAGES.email
  return null
}

export type FieldErrors = Record<string, string>

export function validateEstimateFields(values: {
  name: string
  phone: string
  email: string
  propertyAddress?: string
}): FieldErrors {
  const errors: FieldErrors = {}

  if (!isRequired(values.name)) errors.name = MESSAGES.name

  const phoneError = validatePhoneField(values.phone)
  if (phoneError) errors.phone = phoneError

  const emailError = validateEmailField(values.email)
  if (emailError) errors.email = emailError

  const addressError = validateOptionalPropertyAddress(values.propertyAddress ?? '')
  if (addressError) errors.propertyAddress = addressError

  return errors
}

export function validateDoorsEstimateFields(values: {
  name: string
  email: string
  phone: string
  service: string
  message?: string
}): FieldErrors {
  const errors: FieldErrors = {}

  if (!isRequired(values.name)) errors.name = MESSAGES.name

  const emailError = validateEmailField(values.email)
  if (emailError) errors.email = emailError

  const phoneError = validatePhoneField(values.phone)
  if (phoneError) errors.phone = phoneError

  if (!isRequired(values.service)) errors.service = MESSAGES.service

  const messageError = validateOptionalMessage(values.message ?? '')
  if (messageError) errors.message = messageError

  return errors
}

export function validateContactFields(values: {
  firstName: string
  email: string
  phone: string
  message: string
  propertyAddress?: string
}): FieldErrors {
  const errors: FieldErrors = {}

  if (!isRequired(values.firstName)) errors.firstName = MESSAGES.name

  const emailError = validateEmailField(values.email)
  if (emailError) errors.email = emailError

  const phoneError = validatePhoneField(values.phone)
  if (phoneError) errors.phone = phoneError

  const messageError = validateOptionalMessage(values.message)
  if (messageError) errors.message = messageError

  const addressError = validateOptionalPropertyAddress(values.propertyAddress ?? '')
  if (addressError) errors.propertyAddress = addressError

  return errors
}

export function validateQuickContactFields(values: {
  name: string
  email: string
  phone: string
  message: string
  propertyAddress?: string
}): FieldErrors {
  const errors: FieldErrors = {}

  if (!isRequired(values.name)) errors.name = MESSAGES.name

  const emailError = validateEmailField(values.email)
  if (emailError) errors.email = emailError

  const phoneError = validatePhoneField(values.phone)
  if (phoneError) errors.phone = phoneError

  const messageError = validateOptionalMessage(values.message)
  if (messageError) errors.message = messageError

  const addressError = validateOptionalPropertyAddress(values.propertyAddress ?? '')
  if (addressError) errors.propertyAddress = addressError

  return errors
}

export function setFieldError(
  container: HTMLElement | null,
  message: string | null,
  errorClass = 'fg--error',
  clearOnInput = true,
): void {
  if (!container) return

  container.classList.toggle(errorClass, !!message)

  let errEl = container.querySelector('.fg-error') as HTMLElement | null
  if (message) {
    if (!errEl) {
      errEl = document.createElement('span')
      errEl.className = 'fg-error'
      errEl.setAttribute('role', 'alert')
      container.appendChild(errEl)
    }
    errEl.textContent = message
  } else if (errEl) {
    errEl.remove()
  }

  if (message && clearOnInput) {
    container.querySelectorAll('input, textarea, select').forEach((el) => {
      el.addEventListener('input', () => setFieldError(container, null, errorClass), { once: true })
      el.addEventListener('change', () => setFieldError(container, null, errorClass), { once: true })
    })
  }
}

export function bindFieldValidation(
  field: HTMLTextAreaElement | HTMLInputElement | null,
  container: HTMLElement | null,
  validate: (value: string) => string | null,
  errorClass = 'fg--error',
): void {
  if (!field || !container) return
  field.addEventListener('input', () => {
    queueMicrotask(() => {
      setFieldError(container, validate(field.value), errorClass, false)
    })
  })
}

export function bindOptionalMessageField(
  field: HTMLTextAreaElement | null,
  container: HTMLElement | null,
  errorClass = 'fg--error',
): void {
  bindFieldValidation(field, container, validateOptionalMessage, errorClass)
}

/** Inclusive model years: this year back through 100 years ago. Newest first. */
export function vehicleYearChoices(now = new Date()): number[] {
  const current = now.getFullYear()
  const oldest = current - 100
  const years: number[] = []
  for (let year = current; year >= oldest; year--) years.push(year)
  return years
}

/** Keep a chosen year only when it is one of the select options. */
export function normalizeVehicleYear(value: string, now = new Date()): string {
  const year = value.trim()
  if (!year) return ''
  return vehicleYearChoices(now).some((choice) => String(choice) === year) ? year : ''
}

export function validateVehicleLockoutFields(values: {
  name: string
  phone: string
  location: string
  vehicleMakeModel: string
  comment?: string
  authorized: boolean
}): FieldErrors {
  const errors: FieldErrors = {}

  if (!isRequired(values.name)) errors.name = MESSAGES.name

  if (!isRequired(values.phone)) errors.phone = MESSAGES.phoneRequired
  else if (!isValidPhone(values.phone)) errors.phone = MESSAGES.phone

  if (!isRequired(values.location)) errors.location = MESSAGES.location
  if (!isRequired(values.vehicleMakeModel)) errors.vehicleMakeModel = MESSAGES.vehicleMakeModel

  const commentError = validateOptionalMessage(values.comment ?? '')
  if (commentError) errors.comment = commentError

  if (!values.authorized) errors.authorized = MESSAGES.authorization

  return errors
}

export function applyFieldErrors(
  fieldMap: Record<string, HTMLElement | null>,
  errors: FieldErrors,
  errorClass = 'fg--error',
): boolean {
  let valid = true
  for (const [key, container] of Object.entries(fieldMap)) {
    const message = errors[key] ?? null
    if (message) valid = false
    setFieldError(container, message, errorClass)
  }
  return valid
}

export function clearFormErrors(form: HTMLElement, errorClass = 'fg--error'): void {
  form.querySelectorAll(`.${errorClass}`).forEach((el) => {
    setFieldError(el as HTMLElement, null, errorClass)
  })
}
