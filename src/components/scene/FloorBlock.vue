<script setup>
import { computed } from 'vue'

const props = defineProps({
  x: { type: Number, default: 0 },
  y: { type: Number, default: 0 },
  width: { type: Number, required: true },
  height: { type: Number, required: true },
  index: { type: Number, default: 0 },
  variant: { type: String, default: 'floor' },
  falling: { type: Boolean, default: false },
})

const SPRITE_BASE = `${import.meta.env.BASE_URL}assets/sprites/`
const FLOOR_SPRITE_COUNT = 4

const spriteSrc = computed(() => {
  if (props.variant === 'base') return `${SPRITE_BASE}base.svg`
  const num = (((props.index % FLOOR_SPRITE_COUNT) + FLOOR_SPRITE_COUNT) % FLOOR_SPRITE_COUNT) + 1
  return `${SPRITE_BASE}floor-${num}.svg`
})

const style = computed(() => ({
  width: `${props.width}px`,
  height: `${props.height}px`,
  transform: `translate3d(${props.x}px, ${-props.y}px, 0)`,
}))
</script>

<template>
  <div class="gs-floor" :class="[`is-${variant}`, { 'is-falling': falling }]" :style="style">
    <div class="gs-floor-body">
      <img class="gs-floor-sprite" :src="spriteSrc" alt="" draggable="false" />
    </div>
  </div>
</template>