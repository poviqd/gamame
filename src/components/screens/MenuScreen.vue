<script setup>
import GameOverlay from './GameOverlay.vue'

defineProps({
  bestHeight: { type: Number, default: 0 },
  bestScore: { type: Number, default: 0 },
})
defineEmits(['play', 'leaderboard', 'stats'])
</script>

<template>
  <GameOverlay label="Главное меню">
    <h1 class="gm-title">gamame</h1>
    <p class="gm-subtitle">Построй небоскрёб одним точным нажатием</p>

    <p v-if="bestHeight > 0" class="gm-best">
      Рекорд: <strong>{{ bestHeight }}</strong> эт. · <strong>{{ bestScore }}</strong> очк.
    </p>

    <div class="gm-actions">
      <button type="button" class="gm-btn gm-btn-primary" data-autofocus @click="$emit('play')">Играть</button>
      <button type="button" class="gm-btn" @click="$emit('stats')">Статистика</button>
      <button type="button" class="gm-btn" @click="$emit('leaderboard')">Таблица лидеров</button>
    </div>

    <ul class="gm-hints">
      <li><kbd>Space</kbd> / <kbd>Enter</kbd> / клик / касание — сбросить этаж</li>
      <li><kbd>P</kbd> / <kbd>Esc</kbd> — пауза</li>
    </ul>
  </GameOverlay>
</template>
