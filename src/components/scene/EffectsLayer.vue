<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import FloorBlock from './FloorBlock.vue'
import { on } from '../../scene/feedbackBus'
import { FLOOR_HEIGHT, FLOOR_WIDTH, LABELS, WORLD_WIDTH } from '../../scene/config'

const props = defineProps({
  floorCount: { type: Number, default: 0 },
})

const SPRITE_BASE = `${import.meta.env.BASE_URL}assets/sprites/`
const SPRITES = {
  ring: `${SPRITE_BASE}drop-ring.svg`,
  dust: `${SPRITE_BASE}dust.svg`,
  star: `${SPRITE_BASE}star.svg`,
}

const effects = ref([])
let nextId = 1
let offs = []

const rnd = (min, max) => min + Math.random() * (max - min)

function normalize(rect) {
  return {
    x: rect.x ?? 0,
    y: rect.y ?? 0,
    width: rect.width ?? FLOOR_WIDTH,
    height: rect.height ?? FLOOR_HEIGHT,
  }
}

function labelShift(rect) {
  const center = rect.x + rect.width / 2
  return Math.min(Math.max(center, 110), WORLD_WIDTH - 110) - center
}

function makeDust(rect) {
  return Array.from({ length: 8 }, (_, n) => {
    const left = n % 2 === 0
    return {
      n,
      ox: left ? 0 : rect.width,
      dx: (left ? -1 : 1) * rnd(14, 44),
      dy: -rnd(4, 20),
      s: rnd(14, 24),
      delay: Math.round(rnd(0, 70)),
    }
  })
}

function makeStars() {
  return Array.from({ length: 12 }, (_, n) => {
    const angle = (n / 12) * Math.PI * 2 + rnd(-0.2, 0.2)
    const distance = rnd(50, 110)
    return {
      n,
      dx: Math.cos(angle) * distance,
      dy: Math.sin(angle) * distance - 10,
      rot: rnd(-240, 240),
      s: rnd(16, 26),
    }
  })
}

function add(kind, rect, extra) {
  effects.value.push({ id: nextId++, kind, ...rect, index: props.floorCount, ...extra })
}

function remove(id) {
  effects.value = effects.value.filter((effect) => effect.id !== id)
}

const handlers = {
  drop(payload) {
    add('drop', normalize(payload), { life: 340 })
  },
  land(payload) {
    const rect = normalize(payload)
    add('land', rect, { life: 700, dust: makeDust(rect) })
  },
  perfect(payload) {
    const rect = normalize(payload)
    add('perfect', rect, { life: 1100, stars: makeStars(), shift: labelShift(rect) })
  },
  miss(payload) {
    const rect = normalize(payload)
    const side = rect.x + rect.width / 2 < WORLD_WIDTH / 2 ? -1 : 1
    add('miss', rect, {
      life: 1100,
      drift: side * rnd(50, 120),
      rot: side * rnd(18, 40),
      shift: labelShift(rect),
    })
  },
}

onMounted(() => {
  offs = [
    ...Object.keys(handlers).map((name) => on(name, handlers[name])),
    on('reset', () => {
      effects.value = []
    }),
  ]
})

onBeforeUnmount(() => offs.forEach((off) => off()))

const rootStyle = (effect) => ({
  width: `${effect.width}px`,
  height: `${effect.height}px`,
  transform: `translate3d(${effect.x}px, ${-effect.y}px, 0)`,
  '--life': `${effect.life}ms`,
})

const dustStyle = (dust) => ({
  '--ox': `${dust.ox}px`,
  '--dx': `${dust.dx}px`,
  '--dy': `${dust.dy}px`,
  '--s': `${dust.s}px`,
  '--delay': `${dust.delay}ms`,
})

const starStyle = (star) => ({
  '--dx': `${star.dx}px`,
  '--dy': `${star.dy}px`,
  '--rot': `${star.rot}deg`,
  '--s': `${star.s}px`,
})
</script>

<template>
  <div
    v-for="effect in effects"
    :key="effect.id"
    class="gs-fx"
    :class="`gs-fx-${effect.kind}`"
    :style="rootStyle(effect)"
    @animationend.self="remove(effect.id)"
  >
    <template v-if="effect.kind === 'drop'">
      <img class="gs-drop-ring l" :src="SPRITES.ring" alt="" draggable="false" />
      <img class="gs-drop-ring r" :src="SPRITES.ring" alt="" draggable="false" />
    </template>

    <template v-else-if="effect.kind === 'land'">
      <img v-for="dust in effect.dust" :key="dust.n" class="gs-dust" :src="SPRITES.dust" :style="dustStyle(dust)" alt="" draggable="false" />
    </template>

    <template v-else-if="effect.kind === 'perfect'">
      <div class="gs-glow"></div>
      <img v-for="star in effect.stars" :key="star.n" class="gs-star" :src="SPRITES.star" :style="starStyle(star)" alt="" draggable="false" />
      <div class="gs-label perfect" :style="{ '--shift': `${effect.shift}px` }">
        <span class="gs-label-icon">★</span>
        <span>{{ LABELS.perfect }}</span>
      </div>
    </template>

    <template v-else>
      <div class="gs-ghost" :style="{ '--drift': effect.drift, '--rot': effect.rot }">
        <FloorBlock :width="effect.width" :height="effect.height" :index="effect.index" />
      </div>
      <div class="gs-label miss" :style="{ '--shift': `${effect.shift}px` }">
        <span class="gs-label-icon">✕</span>
        <span>{{ LABELS.miss }}</span>
      </div>
    </template>
  </div>
</template>