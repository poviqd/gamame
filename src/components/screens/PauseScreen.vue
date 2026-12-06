<script setup>
import GameOverlay from './GameOverlay.vue'

defineEmits(['resume', 'menu'])
</script>

<template>
  <GameOverlay label="Пауза">
    <h2 class="gm-title gm-title-sm">Пауза</h2>
    <div class="gm-actions">
      <button type="button" class="gm-btn gm-btn-primary" data-autofocus @click="$emit('resume')">Продолжить</button>
      <button type="button" class="gm-btn" @click="$emit('menu')">Выйти в меню</button>
    </div>
    <p class="gm-hint-line"><kbd>P</kbd> / <kbd>Esc</kbd> — продолжить</p>
  </GameOverlay>
</template>
