<script setup>
import { soundEnabled, toggleSound } from '../scene/sound'

const stop = (event) => event.stopPropagation()

function onClick(event) {
  event.stopPropagation()
  toggleSound()
  event.currentTarget.blur()
}
</script>

<template>
  <button
    type="button"
    class="sound-toggle"
    :class="{ off: !soundEnabled }"
    :aria-pressed="soundEnabled"
    :aria-label="soundEnabled ? 'Выключить звук' : 'Включить звук'"
    :title="soundEnabled ? 'Звук включён' : 'Звук выключен'"
    @pointerdown="stop"
    @pointerup="stop"
    @mousedown="stop"
    @touchstart="stop"
    @keydown="stop"
    @keyup="stop"
    @click="onClick"
  >
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <path d="M3 9v6h4l5 4V5L7 9H3z" fill="currentColor" />
      <template v-if="soundEnabled">
        <path d="M15.5 8.5a5 5 0 0 1 0 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        <path d="M18.5 5.5a9 9 0 0 1 0 13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
      </template>
      <template v-else>
        <path d="M16 9l5 6M21 9l-5 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" />
      </template>
    </svg>
  </button>
</template>

<style scoped>
.sound-toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 2px solid rgba(255, 255, 255, 0.85);
  border-radius: 50%;
  background: rgba(29, 39, 64, 0.82);
  color: #fff;
  cursor: pointer;
  touch-action: manipulation;
  transition: transform 0.12s ease, background 0.12s ease;
}

.sound-toggle:hover {
  background: rgba(29, 39, 64, 0.95);
}

.sound-toggle:active {
  transform: scale(0.92);
}

.sound-toggle:focus-visible {
  outline: 3px solid #ffc233;
  outline-offset: 2px;
}

.sound-toggle.off {
  background: rgba(90, 96, 112, 0.85);
  color: #ffd5d5;
}
</style>
