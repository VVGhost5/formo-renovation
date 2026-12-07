<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { validateOptionalMessage, validateOptionalPropertyAddress, validateQuickContactFields } from '../../utils/formValidation'
import { filesToPhotoAttachments, photoSelectionError } from '../../utils/photoAttachments'
import { formatPhoneInput } from '../../utils/phoneMask'
import { useWorkingStatus } from '../../utils/useWorkingStatus'
import FormPrivacyNote from './FormPrivacyNote.vue'
import type { QuickFormCopy } from '../../utils/sanity/types'
import { FORM_RESPONSE_NOTE, FORM_RESPONSE_PROMISE } from '../../utils/responseTimes'

const props = defineProps<{
  open: boolean
  phone?: string
  email?: string
  workingHours?: string
  emailNote?: string
  whatsapp?: string
  whatsappNote?: string
  formPrivacyNotice?: string
  quickForm?: QuickFormCopy
}>()

const emit = defineEmits<{ close: [] }>()

const mounted = ref(false)
const callbackOpen = ref(false)
const name = ref('')
const emailAddress = ref('')
const phoneNumber = ref('')
const propertyAddress = ref('')
const message = ref('')
type PhotoPreview = { file: File; url: string; name: string }
const photoPreviews = ref<PhotoPreview[]>([])
const photosError = ref('')
const photosInput = ref<HTMLInputElement | null>(null)
const submitted = ref(false)
const submitting = ref(false)
const submitError = ref('')
const fieldErrors = ref<Record<string, string>>({})

function close() { emit('close') }

const whatsappHref = computed(() => {
  const digits = (props.whatsapp ?? '').replace(/\D/g, '')
  return digits ? `https://wa.me/${digits}` : ''
})

const hoursLabel = computed(() => props.workingHours?.trim() || 'Mon – Sat, 8:00 AM – 6:00 PM')
const online = useWorkingStatus(hoursLabel)

function toggleCallback() {
  callbackOpen.value = !callbackOpen.value
}

function revokePreviews(list: PhotoPreview[]) {
  for (const item of list) URL.revokeObjectURL(item.url)
}

function openPhotos() {
  photosInput.value?.click()
}

function onPhotosSelected(event: Event) {
  const input = event.target as HTMLInputElement
  const incoming = Array.from(input.files ?? [])
  const merged = [...photoPreviews.value.map((item) => item.file), ...incoming]
  const error = photoSelectionError(merged)
  input.value = ''
  if (error) {
    photosError.value = error
    return
  }
  photosError.value = ''
  revokePreviews(photoPreviews.value)
  photoPreviews.value = merged.map((file) => ({
    file,
    name: file.name,
    url: URL.createObjectURL(file),
  }))
}

function removePhoto(index: number) {
  const removed = photoPreviews.value[index]
  if (removed) URL.revokeObjectURL(removed.url)
  photoPreviews.value = photoPreviews.value.filter((_, i) => i !== index)
  photosError.value = ''
}

async function handleSubmit() {
  const errors = validateQuickContactFields({
    name: name.value,
    email: emailAddress.value,
    phone: phoneNumber.value,
    message: message.value,
    propertyAddress: propertyAddress.value,
  })
  fieldErrors.value = errors
  if (Object.keys(errors).length > 0) return

  submitting.value = true
  submitError.value = ''
  try {
    const photos = photoPreviews.value.length
      ? await filesToPhotoAttachments(photoPreviews.value.map((item) => item.file))
      : []
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        formType: 'request-message-response',
        Name: name.value.trim(),
        Email: emailAddress.value.trim(),
        Phone: phoneNumber.value.trim(),
        propertyAddress: propertyAddress.value.trim(),
        Message: message.value.trim(),
        Timestamp: new Date().toISOString(),
        photos,
      }),
    })
    const data = await res.json()
    if (data.ok) {
      revokePreviews(photoPreviews.value)
      photoPreviews.value = []
      submitted.value = true
    } else {
      submitError.value = 'Something went wrong. Please try again.'
    }
  } catch {
    submitError.value = 'Something went wrong. Please try again.'
  } finally {
    submitting.value = false
  }
}

function clearFieldError(field: string) {
  if (fieldErrors.value[field]) {
    const next = { ...fieldErrors.value }
    delete next[field]
    fieldErrors.value = next
  }
}

function onAddressInput(event: Event) {
  const value = (event.target as HTMLInputElement).value
  const error = validateOptionalPropertyAddress(value)
  if (error) fieldErrors.value = { ...fieldErrors.value, propertyAddress: error }
  else clearFieldError('propertyAddress')
}

function onMessageInput(event: Event) {
  const value = (event.target as HTMLTextAreaElement).value
  const error = validateOptionalMessage(value)
  if (error) fieldErrors.value = { ...fieldErrors.value, message: error }
  else clearFieldError('message')
}

function onPhoneInput() {
  const formatted = formatPhoneInput(phoneNumber.value)
  if (formatted !== phoneNumber.value) phoneNumber.value = formatted
  clearFieldError('phone')
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.open) close()
}

onMounted(() => {
  mounted.value = true
  document.addEventListener('keydown', onKey)
})
onUnmounted(() => {
  document.removeEventListener('keydown', onKey)
  revokePreviews(photoPreviews.value)
})
</script>

<template>
  <Teleport v-if="mounted" to="body">
    <Transition name="overlay-fade">
      <div v-if="open" class="cd-overlay" @click="close" aria-hidden="true" />
    </Transition>

    <Transition name="drawer-slide">
      <aside v-if="open" class="cd-drawer" role="dialog" aria-modal="true" aria-label="Contact us">
        <!-- Header -->
        <div class="cd-header">
          <div class="cd-header-left">
            <div class="cd-header-eyebrow">Free consultation</div>
            <h2 class="cd-header-title">Contact Us</h2>
          </div>
          <button class="cd-close" @click="close" aria-label="Close">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M15 5L5 15M5 5l10 10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
            </svg>
          </button>
        </div>

        <div class="cd-body">
          <!-- Contact channels -->
          <ul class="cd-channels">
            <li>
            <div class="cd-channel cd-hours-tab">
              <span class="cd-ch-icon"><i class="fa-regular fa-clock"></i></span>
              <div class="cd-ch-body">
                <div class="cd-ch-label">Working hours</div>
                <div class="cd-ch-value">{{ hoursLabel }}</div>
                <div
                  v-if="online !== null"
                  class="cd-hours-status"
                  :class="online ? 'is-online' : 'is-offline'"
                >
                  {{ online ? 'We are online' : 'We are offline' }}
                </div>
              </div>
            </div>
            </li>
            <li>
            <a :href="`tel:${(phone ?? '+12500000000').replace(/\D/g,'')}`" class="cd-channel">
              <span class="cd-ch-icon"><i class="fa-solid fa-phone"></i></span>
              <div class="cd-ch-body">
                <div class="cd-ch-label">Phone</div>
                <div class="cd-ch-value">{{ phone ?? '+1 (250) 000-0000' }}</div>
                <div class="cd-ch-note">{{ workingHours || 'Mon – Sat, 8:00 AM – 6:00 PM' }}</div>
              </div>
              <span class="cd-ch-arrow">→</span>
            </a>
            </li>
            <li v-if="whatsappHref">
            <a :href="whatsappHref" class="cd-channel" target="_blank" rel="noopener noreferrer">
              <span class="cd-ch-icon"><i class="fa-brands fa-whatsapp"></i></span>
              <div class="cd-ch-body">
                <div class="cd-ch-label">WhatsApp</div>
                <div class="cd-ch-value">{{ whatsapp }}</div>
                <div v-if="whatsappNote" class="cd-ch-note">{{ whatsappNote }}</div>
              </div>
              <span class="cd-ch-arrow">→</span>
            </a>
            </li>
            <li>
            <a :href="`mailto:${email ?? 'hello@formorenovations.ca'}`" class="cd-channel">
              <span class="cd-ch-icon"><i class="fa-solid fa-envelope"></i></span>
              <div class="cd-ch-body">
                <div class="cd-ch-label">Email</div>
                <div class="cd-ch-value">{{ email ?? 'hello@formorenovations.ca' }}</div>
                <div class="cd-ch-note">{{ emailNote || FORM_RESPONSE_NOTE }}</div>
              </div>
              <span class="cd-ch-arrow">→</span>
            </a>
            </li>
            <li class="cd-callback" :class="{ open: callbackOpen }">
            <button
              type="button"
              class="cd-channel cd-callback-toggle"
              :aria-expanded="callbackOpen"
              aria-controls="cd-callback-panel"
              @click="toggleCallback"
            >
              <span class="cd-ch-icon"><i class="fa-solid fa-phone-volume"></i></span>
              <div class="cd-ch-body">
                <div class="cd-ch-label">Request callback</div>
                <div class="cd-ch-value">Leave your contacts and we'll call you back</div>
              </div>
              <span class="cd-ch-toggle" aria-hidden="true">
                <i :class="callbackOpen ? 'fa-solid fa-minus' : 'fa-solid fa-plus'"></i>
              </span>
            </button>
            <div v-show="callbackOpen" id="cd-callback-panel" class="cd-callback-panel">
              <div v-if="submitted" class="cd-success">
                <div class="cd-success-icon"><i class="fa-solid fa-check"></i></div>
                <div class="cd-success-title">Message sent!</div>
                <p class="cd-success-sub">{{ FORM_RESPONSE_PROMISE }}</p>
              </div>
              <form v-else class="cd-form" @submit.prevent="handleSubmit" novalidate>
                <div class="cd-fg" :class="{ 'fg--error': fieldErrors.name }">
                  <label for="cd-name">{{ quickForm?.nameLabel || 'Name' }} <span class="field-req" aria-hidden="true">*</span></label>
                  <input
                    id="cd-name"
                    v-model="name"
                    type="text"
                    :placeholder="quickForm?.namePlaceholder || 'Your name'"
                    autocomplete="name"
                    @input="clearFieldError('name')"
                  />
                  <span v-if="fieldErrors.name" class="fg-error" role="alert">{{ fieldErrors.name }}</span>
                </div>
                <div class="cd-fg" :class="{ 'fg--error': fieldErrors.email }">
                  <label for="cd-email">{{ quickForm?.emailLabel || 'Email' }} <span class="field-req" aria-hidden="true">*</span></label>
                  <input
                    id="cd-email"
                    v-model="emailAddress"
                    type="email"
                    :placeholder="quickForm?.emailPlaceholder || 'mymail@example.com'"
                    autocomplete="email"
                    @input="clearFieldError('email')"
                  />
                  <span v-if="fieldErrors.email" class="fg-error" role="alert">{{ fieldErrors.email }}</span>
                </div>
                <div class="cd-fg" :class="{ 'fg--error': fieldErrors.phone }">
                  <label for="cd-phone">{{ quickForm?.phoneLabel || 'Phone number' }}</label>
                  <input
                    id="cd-phone"
                    v-model="phoneNumber"
                    type="tel"
                    :placeholder="quickForm?.phonePlaceholder || '+1 (250) 000-0000'"
                    autocomplete="tel"
                    @input="onPhoneInput"
                  />
                  <span v-if="fieldErrors.phone" class="fg-error" role="alert">{{ fieldErrors.phone }}</span>
                </div>
                <div class="cd-fg" :class="{ 'fg--error': fieldErrors.propertyAddress }">
                  <label for="cd-property-address">{{ quickForm?.propertyAddressLabel || 'Property address' }}</label>
                  <input
                    id="cd-property-address"
                    v-model="propertyAddress"
                    type="text"
                    :placeholder="quickForm?.propertyAddressPlaceholder || 'Write your address, or describe your location'"
                    autocomplete="street-address"
                    @input="onAddressInput"
                  />
                  <span v-if="fieldErrors.propertyAddress" class="fg-error" role="alert">{{ fieldErrors.propertyAddress }}</span>
                </div>
                <div class="cd-fg" :class="{ 'fg--error': fieldErrors.message }">
                  <label for="cd-message">{{ quickForm?.messageLabel || 'Tell us about your project' }}</label>
                  <textarea
                    id="cd-message"
                    v-model="message"
                    :placeholder="quickForm?.messagePlaceholder || 'Describe your project briefly…'"
                    rows="3"
                    @input="onMessageInput"
                  ></textarea>
                  <span v-if="fieldErrors.message" class="fg-error" role="alert">{{ fieldErrors.message }}</span>
                </div>
                <div class="hfo-photos">
                  <div class="hfo-photos-label">Photos <span class="hfo-photos-opt">(optional)</span></div>
                  <div class="hfo-photos-drop">
                    <button type="button" class="hfo-photos-btn" @click="openPhotos">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>
                      Attach photos
                    </button>
                    <input
                      ref="photosInput"
                      type="file"
                      accept="image/*"
                      multiple
                      style="display:none"
                      aria-label="Attach photos"
                      @change="onPhotosSelected"
                    />
                    <p class="hfo-photos-hint">Add up to 5 photos of the issue.</p>
                  </div>
                  <div v-if="photoPreviews.length" class="hfo-photos-previews">
                    <div v-for="(photo, index) in photoPreviews" :key="photo.url" class="hfo-photo-thumb">
                      <img :src="photo.url" :alt="photo.name" />
                      <button type="button" class="hfo-photo-remove" :aria-label="`Remove ${photo.name}`" @click="removePhoto(index)">×</button>
                    </div>
                  </div>
                  <p v-if="photosError" class="hfo-photos-error" role="alert">{{ photosError }}</p>
                </div>
                <p v-if="submitError" class="cd-error">{{ submitError }}</p>
                <button
                  type="submit"
                  class="cd-submit"
                  :class="{ loading: submitting }"
                  :disabled="submitting"
                >
                  <span v-if="!submitting">Send Message →</span>
                  <span v-else class="cd-spinner"></span>
                </button>
                <FormPrivacyNote :text="formPrivacyNotice" />
              </form>
            </div>
            </li>
          </ul>
        </div>
      </aside>
    </Transition>
  </Teleport>
</template>
