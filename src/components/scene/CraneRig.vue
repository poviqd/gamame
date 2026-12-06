<script setup>
import { computed } from 'vue'
import { BEAM_TOP, WORLD_WIDTH } from '../../scene/config'

const props = defineProps({
  trolleyX: { type: Number, required: true },
  floor: { type: Object, default: null },
  height: { type: Number, required: true },
  dropping: { type: Boolean, default: false },
})

const SPRITE_BASE = `${import.meta.env.BASE_URL}assets/sprites/`
const BEAM_HEIGHT = 16
const trolleyTop = BEAM_TOP + BEAM_HEIGHT
const cableStart = trolleyTop + 14

const attached = computed(() => Boolean(props.floor) && !props.dropping)
const leftAnchor = computed(() => (props.floor ? props.floor.left + (props.floor.right - props.floor.left) * 0.2 : 0))
const rightAnchor = computed(() => (props.floor ? props.floor.left + (props.floor.right - props.floor.left) * 0.8 : 0))

const beamStyle = {
  top: `${BEAM_TOP}px`,
  backgroundImage: `url("${SPRITE_BASE}crane-beam.svg")`,
}

const trolleyStyle = computed(() => ({
  left: `${props.trolleyX}px`,
  top: `${trolleyTop}px`,
}))

const hookStyle = computed(() => ({
  left: `${props.trolleyX}px`,
  top: `${cableStart}px`,
}))
</script>

<template>
  <div class="gs-crane" aria-hidden="true">
    <div class="gs-crane-beam" :style="beamStyle"></div>

    <svg
      v-if="attached"
      class="gs-crane-cables"
      :width="WORLD_WIDTH"
      :height="height"
      :viewBox="`0 0 ${WORLD_WIDTH} ${height}`"
      overflow="visible"
    >
      <line :x1="trolleyX" :y1="cableStart" :x2="leftAnchor" :y2="floor.top" stroke="#1d2740" stroke-width="2.5" />
      <line :x1="trolleyX" :y1="cableStart" :x2="rightAnchor" :y2="floor.top" stroke="#1d2740" stroke-width="2.5" />
    </svg>

    <div v-else class="gs-hook-swing" :class="{ 'is-kick': dropping }" :style="hookStyle">
      <div class="gs-hook-cable"></div>
      <img class="gs-crane-hook" :src="`${SPRITE_BASE}crane-hook.svg`" alt="" draggable="false" />
    </div>

    <img class="gs-crane-trolley" :src="`${SPRITE_BASE}crane-trolley.svg`" :style="trolleyStyle" alt="" draggable="false" />
  </div>
</template>