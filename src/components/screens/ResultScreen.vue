<script setup>
import GameOverlay from './GameOverlay.vue'

defineProps({
  result: { type: Object, required: true },
})
defineEmits(['restart', 'menu'])
</script>

<template>
  <GameOverlay label="Результат попытки">
    <h2 class="gm-title gm-title-sm">Башня готова!</h2>


    <p v-if="result.isNewRecord" class="gm-record"><span aria-hidden="true">★</span> Новый рекорд!</p>

    <dl class="gm-stats">
      <div class="gm-stat gm-stat-main">
        <dt>Высота</dt>
        <dd>{{ result.height }} эт.</dd>
      </div>
      <div class="gm-stat">
        <dt>Счёт</dt>
        <dd>{{ result.score }}</dd>
      </div>
      <div class="gm-stat">
        <dt>Лучший результат</dt>
        <dd>{{ result.bestHeight }} эт. · {{ result.bestScore }}</dd>
      </div>
    </dl>

    <div class="gm-actions">
      <button type="button" class="gm-btn gm-btn-primary" data-autofocus @click="$emit('restart')">Ещё раз</button>
      <button type="button" class="gm-btn" @click="$emit('menu')">В меню</button>
    </div>
  </GameOverlay>
</template>
