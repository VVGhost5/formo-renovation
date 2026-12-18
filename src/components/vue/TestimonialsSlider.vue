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
const sliderRef = ref<HTMLElement | null>(null)
const dragging = ref(false)
const dragX = ref(0)

const maxIndex = computed(() => Math.max(0, reviews.value.length - visible.value))

watch(visible, () => {
  if (current.value > maxIndex.value) current.value = maxIndex.value
  gestureToken++
  gesture = null
  dragging.value = false
  dragX.value = 0
})

const trackStyle = computed(() => {
  const gaps = Math.max(0, visible.value - 1)
  const cardWidth = `calc((100% - ${gaps * 16}px) / ${visible.value})`
  const offset    = `calc(${current.value} * (${cardWidth} + 16px))`
  return { transform: `translateX(calc(-1 * ${offset} + ${dragX.value}px))` }
})

function prev() { if (current.value > 0) current.value-- }
function next() { if (current.value < maxIndex.value) current.value++ }
function goTo(i: number) { current.value = Math.min(i, maxIndex.value) }

// Touch swipes the same index the arrow buttons use. A finger is required,
// so a mouse on desktop still uses the buttons.
const SWIPE_DISTANCE = 48
const FLICK_VELOCITY = 0.45

type Gesture = {
  pointerId: number
  startX: number
  startY: number
  lastX: number
  lastT: number
  velocity: number
  axis: 'undecided' | 'x' | 'y'
}

let gesture: Gesture | null = null
let gestureToken = 0

function canSwipe() {
  return reviews.value.length > visible.value
}

function onPointerDown(e: PointerEvent) {
  if (!canSwipe() || e.pointerType !== 'touch' || e.button !== 0) return
  const target = e.target instanceof Element ? e.target : null
  if (target?.closest('a, button, input, textarea, select')) return

  gestureToken++
  dragging.value = false
  dragX.value = 0
  gesture = {
    pointerId: e.pointerId,
    startX: e.clientX,
    startY: e.clientY,
    lastX: e.clientX,
    lastT: performance.now(),
    velocity: 0,
    axis: 'undecided',
  }
}

function onPointerMove(e: PointerEvent) {
  const active = gesture
  if (!active || e.pointerId !== active.pointerId) return

  const dx = e.clientX - active.startX
  const dy = e.clientY - active.startY
  const now = performance.now()
  active.velocity = (e.clientX - active.lastX) / Math.max(1, now - active.lastT)
  active.lastX = e.clientX
  active.lastT = now

  if (active.axis === 'undecided') {
    if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return
    active.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
    if (active.axis === 'y') {
      gesture = null
      return
    }
    dragging.value = true
    try {
      sliderRef.value?.setPointerCapture(e.pointerId)
    } catch {
      // Capture can fail if the pointer already ended. The swipe still tracks while the finger stays on the cards.
    }
  }

  if (active.axis !== 'x') return
  const pastStart = current.value <= 0 && dx > 0
  const pastEnd = current.value >= maxIndex.value && dx < 0
  dragX.value = pastStart || pastEnd ? dx * 0.28 : dx
}

function settleGesture(advance: -1 | 0 | 1) {
  const token = gestureToken
  dragging.value = false
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      if (token !== gestureToken) return
      dragX.value = 0
      if (advance === 1) next()
      else if (advance === -1) prev()
    })
  })
}

function onPointerUp(e: PointerEvent) {
  const active = gesture
  if (!active || e.pointerId !== active.pointerId) return

  const dx = e.clientX - active.startX
  const horizontal = active.axis === 'x'
  const velocity = active.velocity
  gesture = null

  if (!horizontal) {
    dragging.value = false
    dragX.value = 0
    return
  }

  const flickNext = velocity <= -FLICK_VELOCITY && dx < -12
  const flickPrev = velocity >= FLICK_VELOCITY && dx > 12
  const advance: -1 | 0 | 1 =
    dx <= -SWIPE_DISTANCE || flickNext ? 1
    : dx >= SWIPE_DISTANCE || flickPrev ? -1
    : 0
  settleGesture(advance)
}

function onPointerCancel(e: PointerEvent) {
  if (!gesture || e.pointerId !== gesture.pointerId) return
  gesture = null
  settleGesture(0)
}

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
      <div
        v-else
        ref="sliderRef"
        class="testi-slider-wrap"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="onPointerUp"
        @pointercancel="onPointerCancel"
      >
        <ul
          class="testi-track"
          :class="{ 'is-dragging': dragging }"
          :style="trackStyle"
          role="list"
        >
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
