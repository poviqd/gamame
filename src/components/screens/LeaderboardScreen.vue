<script setup>
import GameOverlay from './GameOverlay.vue'

defineProps({
  records: {
    type: Array,
    default: () => [],
  },
})

const emit = defineEmits(['back'])
</script>

<template>
  <GameOverlay label="Таблица лидеров">
    <h2 class="gm-title gm-title-sm">Таблица лидеров</h2>

    <p v-if="records.length === 0">Пока нет результатов</p>

    <table v-else class="gm-leaderboard">
      <thead>
        <tr>
          <th>№</th>
          <th>Игрок</th>
          <th>Очки</th>
          <th>Этажи</th>
        </tr>
      </thead>

      <tbody>
        <tr v-for="(record, index) in records" :key="record.created_at">
          <td>{{ index + 1 }}</td>
          <td>{{ record.player_name }}</td>
          <td>{{ record.score }}</td>
          <td>{{ record.height }}</td>
        </tr>
      </tbody>
    </table>

    <div class="gm-actions">
      <button type="button" class="gm-btn" @click="emit('back')">
        Назад
      </button>
    </div>
  </GameOverlay>
</template>

<style scoped>
.gm-leaderboard {
  width: 100%;
  margin-bottom: 18px;
  border-collapse: collapse;
  font-size: 14px;
  text-align: left;
}

.gm-leaderboard th,
.gm-leaderboard td {
  padding: 8px 5px;
  border-bottom: 1px solid #d8deea;
}

.gm-leaderboard th {
  color: #4a5575;
  font-size: 12px;
}

.gm-leaderboard th:first-child,
.gm-leaderboard td:first-child {
  width: 32px;
  text-align: center;
}

.gm-leaderboard th:nth-child(n + 3),
.gm-leaderboard td:nth-child(n + 3) {
  text-align: right;
  white-space: nowrap;
}

.gm-leaderboard td:nth-child(2) {
  overflow-wrap: anywhere;
}
</style>