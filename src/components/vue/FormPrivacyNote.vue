<script setup lang="ts">
import {computed} from 'vue'
import {splitFormPrivacyNotice} from '../../utils/formPrivacyNotice'

const props = defineProps<{
	text?: string
}>()

const parts = computed(() => splitFormPrivacyNotice(props.text))
</script>

<template>
  <p class="form-privacy">
    {{ parts.before }}<a href="/privacy/">{{ parts.link }}</a>{{ parts.after }}
  </p>
</template>
