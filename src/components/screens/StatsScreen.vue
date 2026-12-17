<script setup>
import { ref } from 'vue'
import GameOverlay from './GameOverlay.vue'

defineProps({
  stats: {
    type: Object,
    required: true,
  },
})

const emit = defineEmits(['back', 'clear'])
const confirmReset = ref(false)

function onClearClick() {
  if (!confirmReset.value) {
    confirmReset.value = true
    return
  }
  confirmReset.value = false
  emit('clear')
}
</script>

<template>
  <GameOverlay label="Статистика">
    <h2 class="gm-title gm-title-sm">Статистика</h2>

    <p v-if="stats.gamesPlayed === 0" class="st-empty">
      Пока нет завершённых раундов. Сыграй хотя бы раз!
    </p>

    <template v-else>
      <div class="st-grid">
        <div class="st-tile">
          <span class="st-label">Раундов</span>
          <strong class="st-val">{{ stats.gamesPlayed }}</strong>
        </div>
        <div class="st-tile">
          <span class="st-label">Всего этажей</span>
          <strong class="st-val">{{ stats.totalFloors }}</strong>
        </div>
        <div class="st-tile">
          <span class="st-label">Ср. высота</span>
          <strong class="st-val">{{ stats.averageHeight }}</strong>
        </div>
        <div class="st-tile">
          <span class="st-label">Ср. счёт</span>
          <strong class="st-val">{{ stats.averageScore }}</strong>
        </div>
        <div class="st-tile">
          <span class="st-label">Лучшая серия</span>
          <strong class="st-val">×{{ stats.bestStreak }}</strong>
        </div>
        <div class="st-tile">
          <span class="st-label">Идеальных</span>
          <strong class="st-val">{{ stats.perfectRate }}%</strong>
        </div>
      </div>

      <div class="st-bar-wrap">
        <div class="st-bar-head">
          <span>Общая точность</span>
          <strong>{{ stats.accuracy }}%</strong>
        </div>
        <div class="st-bar-track">
          <div class="st-bar-fill" :style="{ width: `${stats.accuracy}%` }"></div>
        </div>
      </div>

      <h3 class="st-subtitle">Последние раунды</h3>
      <table class="st-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Этажи</th>
            <th>Счёт</th>
            <th>Идеал</th>
            <th>Точн.</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in stats.history" :key="item.id">
            <td>{{ item.id }}</td>
            <td>{{ item.height }}</td>
            <td>{{ item.score }}</td>
            <td>{{ item.perfects }}</td>
            <td>{{ item.accuracy }}%</td>
          </tr>
        </tbody>
      </table>
    </template>

    <div class="gm-actions">
      <button
        v-if="stats.gamesPlayed > 0"
        type="button"
        class="gm-btn"
        :class="{ 'st-danger': confirmReset }"
        @click="onClearClick"
      >
        {{ confirmReset ? 'Точно сбросить?' : 'Сбросить статистику' }}
      </button>
      <button v-if="confirmReset" type="button" class="gm-btn" @click="confirmReset = false">
        Отмена
      </button>
      <button type="button" class="gm-btn gm-btn-primary" data-autofocus @click="emit('back')">
        Назад
      </button>
    </div>
  </GameOverlay>
</template>

<style scoped>
.st-empty {
  margin: 0 0 18px;
  font-size: 15px;
  color: #4a5575;
}

.st-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
  margin-bottom: 14px;
}

.st-tile {
  display: flex;
  flex-direction: column;
  padding: 8px 10px;
  border-radius: 12px;
  background: #eef2fb;
}

.st-label {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  color: #4a5575;
}

.st-val {
  font-size: 20px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
}

.st-bar-wrap {
  margin-bottom: 16px;
  text-align: left;
}

.st-bar-head {
  display: flex;
  justify-content: space-between;
  margin-bottom: 5px;
  font-size: 13px;
  color: #4a5575;
}

.st-bar-track {
  height: 10px;
  border-radius: 999px;
  background: #d8deea;
  overflow: hidden;
}

.st-bar-fill {
  height: 100%;
  border-radius: 999px;
  background: #4ade80;
  transition: width 0.25s ease;
}

.st-subtitle {
  margin: 0 0 8px;
  font-size: 13px;
  font-weight: 700;
  text-transform: uppercase;
  color: #4a5575;
  text-align: left;
}

.st-table {
  width: 100%;
  margin-bottom: 18px;
  border-collapse: collapse;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}

.st-table th,
.st-table td {
  padding: 6px 4px;
  border-bottom: 1px solid #d8deea;
  text-align: right;
}

.st-table th:first-child,
.st-table td:first-child {
  text-align: center;
  color: #4a5575;
}

.st-table th {
  font-size: 11px;
  color: #4a5575;
}

.st-danger {
  background: #ff6b6b;
  color: #fff;
}

.st-danger:hover {
  background: #ff5252;
}
</style>