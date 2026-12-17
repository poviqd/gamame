<script setup>
import { submitScore, getLeaderboard } from './api/leaderboard'
import { computed, ref } from 'vue'
import GameScene from './components/scene/GameScene.vue'
import GameHud from './components/GameHud.vue'
import SoundToggle from './components/SoundToggle.vue'
import PauseButton from './components/PauseButton.vue'
import MenuScreen from './components/screens/MenuScreen.vue'
import LeaderboardScreen from './components/screens/LeaderboardScreen.vue'
import PauseScreen from './components/screens/PauseScreen.vue'
import ResultScreen from './components/screens/ResultScreen.vue'
import './game/screens.css'
import { MAX_MISSES, PHASE } from './game/constants'
import { useGameFlow } from './game/useGameFlow'
import { useGameInput } from './game/useGameInput'
import { createGameModel } from './game/model'
import StatsScreen from './components/screens/StatsScreen.vue'

const model = createGameModel()
const { floors, activeFloor, height, score, streak, milestone, bestHeight, bestScore, stats, clearStats } = model

const game = useGameFlow(model)
const { state, commands, inRound } = game
const { onAreaPointerDown } = useGameInput(game)

const isMenu = computed(() => state.phase === PHASE.MENU)
const isPaused = computed(() => state.phase === PHASE.PAUSED)
const isResult = computed(() => state.phase === PHASE.GAME_OVER && state.showResult)

const showLeaderboard = ref(false)
const leaderboardRecords = ref([])
const showStats = ref(false)

function openStats() {
  showLeaderboard.value = false
  showStats.value = true
}

function closeStats() {
  showStats.value = false
}

async function openLeaderboard() {
  try {
    const response = await getLeaderboard()

    if (!response.ok) {
      throw new Error(`Django ответил со статусом ${response.status}`)
    }

    leaderboardRecords.value = response.data.records
    showLeaderboard.value = true
  } catch (error) {
    console.error('Не удалось загрузить таблицу лидеров:', error)
  }
}

function closeLeaderboard() {
  showLeaderboard.value = false
}

async function handleScoreSubmit(playerName) {
  const result = state.result

  try {
    const response = await submitScore({
      playerName,
      score: result.score,
      height: result.height,
    })

    console.log('Ответ Django:', response)
  } catch (error) {
    console.error('Не удалось сохранить результат:', error)
  }
}
</script>

<template>
  <div class="game-root">
    <div class="game-area" @pointerdown="onAreaPointerDown">
      <GameScene :floors="floors" :active-floor="activeFloor" :phase="state.phase" />
    </div>

    <GameHud
      v-if="inRound || isPaused"
      :height="height ?? floors.length"
      :score="score ?? 0"
      :streak="streak ?? 0"
      :misses="state.misses"
      :max-misses="MAX_MISSES"
      :milestone="milestone ?? null"
    />

    <div v-if="inRound" class="game-corner left">
      <PauseButton @pause="commands.pause" />
    </div>
    <div class="game-corner right">
      <SoundToggle />
    </div>

    <MenuScreen v-if="isMenu && !showLeaderboard && !showStats" :best-height="bestHeight" :best-score="bestScore" @play="commands.start" @leaderboard="openLeaderboard" @stats="openStats"/>    <LeaderboardScreen v-else-if="isMenu && showLeaderboard" :records="leaderboardRecords" @back="closeLeaderboard"/>
    <StatsScreen v-else-if="isMenu && showStats" :stats="stats" @back="closeStats" @clear="clearStats"/>
    <PauseScreen v-else-if="isPaused" @resume="commands.resume" @menu="commands.toMenu" />
    <ResultScreen v-else-if="isResult" :result="state.result" @restart="commands.restart" @menu="commands.toMenu" @submit="handleScoreSubmit"/>
  </div>
</template>

<style>
html,
body,
#app {
  margin: 0;
  width: 100%;
  height: 100%;
  max-width: none;
  overflow: hidden;
  border: none;
}

.game-root {
  position: fixed;
  inset: 0;
  overflow: hidden;
  background: #8fd3ff;
}

.game-area {
  position: absolute;
  inset: 0;
  touch-action: none;
}
</style>
