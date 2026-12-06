<script setup>
import { nextTick, onMounted, ref } from 'vue'

defineProps({
  label: { type: String, required: true },
})

const root = ref(null)

onMounted(async () => {
  await nextTick()
  root.value?.querySelector('[data-autofocus]')?.focus({ preventScroll: true })
})
</script>

<template>
  <div ref="root" class="gm-overlay" role="dialog" aria-modal="true" :aria-label="label">
    <div class="gm-card">
      <slot />
    </div>
  </div>
</template>
