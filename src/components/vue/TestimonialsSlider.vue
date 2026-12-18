<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import * as Sentry from '@sentry/astro'
import type { GoogleReviewsCache, GoogleReview } from '../../utils/googleReviews'

const props = defineProps<{
  backgroundUrl?: string
}>()

// ── State ──────────────────────────────────────────────────
const reviews   = ref<GoogleReview[]>([])
const loading   = ref(true)
const fetchError = ref(false)

// Desktop shows 3 cards. Below 1024px the CSS card is full width, so step one at a time.
const DESKTOP_QUERY = '(min-width: 1024px)'
const visible = ref(3)
let desktopMedia: MediaQueryList | undefined

function syncVisible() {
  visible.value = desktopMedia?.matches ? 3 : 1
}

onMounted(async () => {
  desktopMedia = window.matchMedia(DESKTOP_QUERY)
  desktopMedia.addEventListener('change', syncVisible)
  syncVisible()

  try {
    const res = await fetch('/api/google-reviews')
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data: GoogleReviewsCache = await res.json()
    reviews.value = data.reviews.filter((r) => r.text?.trim())
  } catch (e) {
    console.warn('[TestimonialsSlider] Could not load Google reviews:', e)
    Sentry.captureException(e)
    fetchError.value = true
  } finally {
    loading.value = false
  }
})

onUnmounted(() => {
  desktopMedia?.removeEventListener('change', syncVisible)
})

// ── Slider logic ───────────────────────────────────────────
const current = ref(0)

const maxIndex = computed(() => Math.max(0, reviews.value.length - visible.value))

watch(visible, () => {
  if (current.value > maxIndex.value) current.value = maxIndex.value
})

const trackStyle = computed(() => {
  const gaps = Math.max(0, visible.value - 1)
  const cardWidth = `calc((100% - ${gaps * 16}px) / ${visible.value})`
  const offset    = `calc(${current.value} * (${cardWidth} + 16px))`
  return { transform: `translateX(calc(-1 * ${offset}))` }
})

function prev() { if (current.value > 0) current.value-- }
function next() { if (current.value < maxIndex.value) current.value++ }
function goTo(i: number) { current.value = Math.min(i, maxIndex.value) }

// ── Helpers ────────────────────────────────────────────────
const bgStyle = computed(() =>
  props.backgroundUrl?.trim()
    ? `background-image: url(${props.backgroundUrl.trim()})`
    : '',
)

function initial(name: string): string {
  return name?.charAt(0)?.toUpperCase() || 'G'
}
</script>

<template>
  <section id="reviews" aria-labelledby="testi-heading">
    <div
      v-if="bgStyle"
      class="testi-bg-img"
      :style="bgStyle"
      aria-hidden="true"
    ></div>

    <div class="container">
      <div class="testi-head">
        <div class="testi-head-left">
          <div class="testi-eyebrow">Testimonials</div>
          <h2 id="testi-heading" class="testi-headline">
            What clients <em>say</em>
            <span class="testi-google-badge" aria-hidden="true">
              <!-- Google "G" logo SVG -->
              <svg width="28" height="28" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
                <path fill="none" d="M0 0h48v48H0z"/>
              </svg>
            </span>
          </h2>
        </div>
        <div v-if="reviews.length > visible" class="testi-head-right">
          <button
            class="testi-arrow"
            :class="{ disabled: current === 0 }"
            aria-label="Previous review"
            @click="prev"
          >←</button>
          <button
            class="testi-arrow"
            :class="{ disabled: current >= maxIndex }"
            aria-label="Next review"
            @click="next"
          >→</button>
        </div>
      </div>

      <!-- Loading skeleton -->
      <div v-if="loading" class="testi-loading" aria-live="polite">
        <div class="testi-skeleton" v-for="i in visible" :key="i"></div>
      </div>

      <!-- Error state -->
      <div v-else-if="fetchError || !reviews.length" class="testi-empty">
        <p>Google reviews could not be loaded. Check us out on <a href="https://g.page/r/CQXmbrY7zD5qEBI/review" target="_blank" rel="noopener noreferrer">Google</a>.</p>
      </div>

      <!-- Slider -->
      <div v-else class="testi-slider-wrap">
        <ul class="testi-track" :style="trackStyle" role="list">
          <li
            v-for="(review, idx) in reviews"
            :key="`${review.authorName}-${idx}`"
            class="testi-card"
          >
            <div class="testi-stars" :aria-label="`${review.rating} out of 5 stars`">
              <span
                v-for="i in 5"
                :key="i"
                class="testi-star"
                :class="{ filled: i <= review.rating }"
                aria-hidden="true"
              >★</span>
            </div>
            <p class="testi-text">"{{ review.text }}"</p>
            <div class="testi-author">
              <div class="testi-avatar">
                <img
                  v-if="review.authorPhotoUrl"
                  :src="review.authorPhotoUrl"
                  :alt="review.authorName"
                  referrerpolicy="no-referrer"
                  loading="lazy"
                />
                <template v-else>{{ initial(review.authorName) }}</template>
              </div>
              <div class="testi-author-info">
                <div class="testi-name">{{ review.authorName }}</div>
                <div v-if="review.relativeTimeDescription" class="testi-meta">
                  {{ review.relativeTimeDescription }}
                </div>
              </div>
              <!-- Small Google icon on each card -->
              <svg class="testi-card-google" width="16" height="16" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
                <path fill="none" d="M0 0h48v48H0z"/>
              </svg>
            </div>
          </li>
        </ul>
      </div>

      <div v-if="!loading && reviews.length > visible" class="testi-dots">
        <span
          v-for="i in reviews.length - visible + 1"
          :key="i"
          class="testi-dot"
          :class="{ active: current === i - 1 }"
          @click="goTo(i - 1)"
        ></span>
      </div>

      <div class="testi-cta">
        <a
          href="https://g.page/r/CQXmbrY7zD5qEBI/review"
          target="_blank"
          rel="noopener noreferrer"
          class="btn-outline-light"
        >Leave a Review on Google</a>
        <a
          href="https://g.page/r/CQXmbrY7zD5qEBI/"
          target="_blank"
          rel="noopener noreferrer"
          class="btn-outline-light"
        >See All Reviews</a>
      </div>
    </div>
  </section>
</template>
