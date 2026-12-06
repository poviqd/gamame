<script setup>
const emit = defineEmits(['pause'])

function onClick(event) {
  emit('pause')
  event.currentTarget.blur()
}
</script>

<template>
  <button type="button" class="pause-button" aria-label="Пауза" title="Пауза (P)" @click="onClick">
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
      <rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" />
      <rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" />
    </svg>
  </button>
</template>

<style scoped>
.pause-button {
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
.pause-button:hover {
  background: rgba(29, 39, 64, 0.95);
}
.pause-button:active {
  transform: scale(0.92);
}
.pause-button:focus-visible {
  outline: 3px solid #ffc233;
  outline-offset: 2px;
}
</style>
