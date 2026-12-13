<script setup>
import { computed, ref, watch } from 'vue'
import { MAX_MISSES } from '../game/constants'

const props = defineProps({
  height: { type: Number, default: 0 },
  score: { type: Number, default: 0 },
  streak: { type: Number, default: 0 },
  misses: { type: Number, default: 0 },
  maxMisses: { type: Number, default: MAX_MISSES },
  milestone: { type: Object, default: null },
})

const remaining = computed(() => Math.max(0, props.maxMisses - props.misses))
const activeMilestone = ref(null)

watch(
  () => props.milestone,
  (next) => {
    activeMilestone.value = next
  },
)
</script>

<template>
  <div class="hud" aria-live="polite">
    <div class="hud-bar">
      <div class="hud-item">
        <span class="hud-label">Этажи</span>
        <span class="hud-value">{{ height }}</span>
      </div>

      <div class="hud-divider" aria-hidden="true"></div>

      <div class="hud-item">
        <span class="hud-label">Счёт</span>
        <span class="hud-value">
          {{ score }}
          <span v-if="streak >= 2" class="hud-streak">×{{ streak }}</span>
        </span>
      </div>

      <div class="hud-divider" aria-hidden="true"></div>

      <div class="hud-item" :aria-label="`Осталось попыток: ${remaining} из ${maxMisses}`">
        <span class="hud-label">Попытки</span>
        <span class="hud-lives">
          <span
            v-for="i in maxMisses"
            :key="i"
            class="hud-life"
            :class="{ 'is-lost': i > remaining }"
          ></span>
        </span>
      </div>
    </div>

    <div
      v-if="activeMilestone"
      :key="activeMilestone.id"
      class="hud-milestone"
      @animationend="activeMilestone = null"
    >
      ★ Рубеж: {{ activeMilestone.floor }} этажей!
    </div>
  </div>
</template>

<style scoped>
.hud {
  position: absolute;
  z-index: 20;
  top: 12px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  max-width: calc(100% - 132px);
  pointer-events: none;
  font-family: system-ui, 'Segoe UI', Roboto, sans-serif;
  -webkit-user-select: none;
  user-select: none;
}

.hud-bar {
  display: flex;
  align-items: center;
  gap: 14px;
  min-height: 44px;
  padding: 6px 16px;
  border: 2px solid rgba(255, 255, 255, 0.85);
  border-radius: 999px;
  background: rgba(29, 39, 64, 0.82);
  color: #fff;
  box-shadow: 0 4px 12px rgba(20, 28, 50, 0.25);
}

.hud-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  line-height: 1.1;
}

.hud-label {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: rgba(255, 255, 255, 0.72);
}

.hud-value {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 18px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
}

.hud-streak {
  padding: 1px 6px;
  border-radius: 999px;
  background: #ffc233;
  color: #1d2740;
  font-size: 12px;
  font-weight: 800;
}

.hud-divider {
  width: 1px;
  height: 24px;
  background: rgba(255, 255, 255, 0.22);
}

.hud-lives {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 20px;
}

.hud-life {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 1.5px solid #fff;
  background: #4ade80;
  transition: transform 0.15s ease, background 0.15s ease, opacity 0.15s ease;
}

.hud-life.is-lost {
  background: transparent;
  opacity: 0.35;
  transform: scale(0.85);
}

.hud-milestone {
  padding: 6px 14px;
  border: 2px solid #1d2740;
  border-radius: 999px;
  background: #ffc233;
  color: #1d2740;
  font-size: 14px;
  font-weight: 800;
  white-space: nowrap;
  box-shadow: 0 4px 0 #1d2740;
  animation: hud-milestone-pop 1.6s ease forwards;
}

@keyframes hud-milestone-pop {
  0% { opacity: 0; transform: translateY(-6px) scale(0.9); }
  15% { opacity: 1; transform: translateY(0) scale(1); }
  80% { opacity: 1; transform: translateY(0) scale(1); }
  100% { opacity: 0; transform: translateY(-8px) scale(0.96); }
}

@media (max-width: 480px) {
  .hud-bar { gap: 10px; padding: 5px 12px; }
  .hud-value { font-size: 15px; }
}
</style>