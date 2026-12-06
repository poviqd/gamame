<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import '../../scene/scene.css'
import CityBackground from './CityBackground.vue'
import CraneRig from './CraneRig.vue'
import EffectsLayer from './EffectsLayer.vue'
import FloorBlock from './FloorBlock.vue'
import TowerView from './TowerView.vue'
import { on } from '../../scene/feedbackBus'
import { setAudioPaused, startFeedbackSound } from '../../scene/sound'
import { useCamera } from '../../scene/useCamera'
import { useSceneScale } from '../../scene/useSceneScale'
import {
  BASE_HEIGHT,
  BASE_WIDTH,
  CAMERA_ANCHOR,
  FLOOR_HEIGHT,
  FLOOR_WIDTH,
  GROUND_HEIGHT,
  HOVER_GAP,
  WORLD_WIDTH,
} from '../../scene/config'

const props = defineProps({
  floors: { type: Array, default: () => [] },
  activeFloor: { type: Object, default: null },
  phase: { type: String, default: 'playing' },
  baseWidth: { type: Number, default: BASE_WIDTH },
  baseHeight: { type: Number, default: BASE_HEIGHT },
})

const viewport = ref(null)
const { scale, visibleHeight } = useSceneScale(viewport)

const paused = computed(() => props.phase === 'paused')
const floorCount = computed(() => props.floors.length)

const towerTop = computed(() => props.floors.reduce((sum, floor) => sum + floor.height, props.baseHeight))

const cameraTarget = computed(() =>
  Math.max(0, towerTop.value - (visibleHeight.value - GROUND_HEIGHT) * CAMERA_ANCHOR),
)
const cameraY = useCamera(cameraTarget, paused, floorCount)

const activeRect = computed(() => {
  const floor = props.activeFloor
  if (!floor) return null
  return {
    x: floor.x,
    width: floor.width ?? FLOOR_WIDTH,
    height: floor.height ?? FLOOR_HEIGHT,
    y: floor.y ?? towerTop.value + HOVER_GAP,
  }
})

const trolleyX = computed(() =>
  activeRect.value ? activeRect.value.x + activeRect.value.width / 2 : WORLD_WIDTH / 2,
)

const craneFloor = computed(() => {
  const rect = activeRect.value
  if (!rect) return null
  return {
    left: rect.x,
    right: rect.x + rect.width,
    top: visibleHeight.value - (GROUND_HEIGHT + rect.y + rect.height - cameraY.value),
  }
})

const stageStyle = computed(() => ({
  width: `${WORLD_WIDTH}px`,
  height: `${visibleHeight.value}px`,
  transform: `translateX(-50%) scale(${scale.value})`,
}))

const worldStyle = computed(() => ({
  bottom: `${GROUND_HEIGHT}px`,
  transform: `translate3d(0, ${cameraY.value}px, 0)`,
}))

const groundStyle = {
  backgroundImage: `url("${import.meta.env.BASE_URL}assets/sprites/ground.svg")`,
}

const shakeClass = ref('')
const flashId = ref(0)
let shakeToggle = false
let stopSound = null
let offs = []

onMounted(() => {
  stopSound = startFeedbackSound()
  offs = [
    on('miss', () => {
      shakeToggle = !shakeToggle
      shakeClass.value = shakeToggle ? 'gs-shake-a' : 'gs-shake-b'
      flashId.value += 1
    }),
    on('reset', () => {
      shakeClass.value = ''
      flashId.value = 0
    }),
  ]
})

onBeforeUnmount(() => {
  if (stopSound) stopSound()
  offs.forEach((off) => off())
})

watch(paused, (value) => setAudioPaused(value))
</script>

<template>
  <div ref="viewport" class="gs-viewport" :class="{ 'is-paused': paused }">
    <CityBackground :camera-y="cameraY" :scale="scale" />
    <div class="gs-stage" :style="stageStyle">
      <div class="gs-shaker" :class="shakeClass" @animationend.self="shakeClass = ''">
        <div class="gs-world" :style="worldStyle">
          <div class="gs-ground" :style="groundStyle"></div>
          <TowerView :floors="floors" :base-width="baseWidth" :base-height="baseHeight" />
          <FloorBlock
            v-if="activeRect"
            variant="active"
            :x="activeRect.x"
            :y="activeRect.y"
            :width="activeRect.width"
            :height="activeRect.height"
            :index="floors.length"
            :falling="phase === 'dropping'"
          />
          <EffectsLayer :floor-count="floors.length" />
        </div>
        <CraneRig
          :trolley-x="trolleyX"
          :floor="craneFloor"
          :height="visibleHeight"
          :dropping="phase === 'dropping'"
        />
      </div>
    </div>
    <div v-if="flashId" :key="flashId" class="gs-flash"></div>
  </div>
</template>