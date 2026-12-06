<script setup>
import { computed } from 'vue'
import { GROUND_HEIGHT } from '../../scene/config'

const props = defineProps({
  cameraY: { type: Number, default: 0 },
  scale: { type: Number, default: 1 },
})

const SPRITE_BASE = `${import.meta.env.BASE_URL}assets/sprites/`
const SKYLINE_HEIGHT = 260

const lift = computed(() => props.cameraY * props.scale)
const ground = computed(() => GROUND_HEIGHT * props.scale)
const skylineHeight = computed(() => SKYLINE_HEIGHT * props.scale)

const skyStyle = { backgroundImage: `url("${SPRITE_BASE}sky.svg")` }
const cloudsStyle = computed(() => ({ transform: `translate3d(0, ${lift.value * 0.18}px, 0)` }))
const sunStyle = computed(() => ({ transform: `translate3d(0, ${lift.value * 0.05}px, 0)` }))
const farStyle = computed(() => ({
  bottom: `${ground.value}px`,
  height: `${skylineHeight.value}px`,
  backgroundImage: `url("${SPRITE_BASE}skyline-far.svg")`,
  transform: `translate3d(0, ${lift.value * 0.1}px, 0)`,
}))
const nearStyle = computed(() => ({
  bottom: `${ground.value}px`,
  height: `${skylineHeight.value * 0.82}px`,
  backgroundImage: `url("${SPRITE_BASE}skyline-near.svg")`,
  transform: `translate3d(0, ${lift.value * 0.22}px, 0)`,
}))
</script>

<template>
  <div class="gs-bg" aria-hidden="true">
    <div class="gs-sky" :style="skyStyle"></div>
    <img class="gs-sun" :src="`${SPRITE_BASE}sun.svg`" :style="sunStyle" alt="" draggable="false" />
    <div class="gs-clouds" :style="cloudsStyle">
      <img class="gs-cloud c1" :src="`${SPRITE_BASE}cloud-1.svg`" alt="" draggable="false" />
      <img class="gs-cloud c2" :src="`${SPRITE_BASE}cloud-2.svg`" alt="" draggable="false" />
      <img class="gs-cloud c3" :src="`${SPRITE_BASE}cloud-3.svg`" alt="" draggable="false" />
    </div>
    <div class="gs-skyline" :style="farStyle"></div>
    <div class="gs-skyline" :style="nearStyle"></div>
  </div>
</template>