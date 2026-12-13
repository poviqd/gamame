<script setup>
import { computed } from 'vue'
import GameScene from './components/scene/GameScene.vue'
import GameHud from './components/GameHud.vue'
import SoundToggle from './components/SoundToggle.vue'
import PauseButton from './components/PauseButton.vue'
import MenuScreen from './components/screens/MenuScreen.vue'
import PauseScreen from './components/screens/PauseScreen.vue'
import ResultScreen from './components/screens/ResultScreen.vue'
import './game/screens.css'
import { MAX_MISSES, PHASE } from './game/constants'
import { useGameFlow } from './game/useGameFlow'
import { useGameInput } from './game/useGameInput'
import { createGameModel } from './game/model'

const model = createGameModel()
const { floors, activeFloor, height, score, streak, milestone, bestHeight, bestScore } = model

const game = useGameFlow(model)
const { state, commands, inRound } = game
const { onAreaPointerDown } = useGameInput(game)

const isMenu = computed(() => state.phase === PHASE.MENU)
const isPaused = computed(() => state.phase === PHASE.PAUSED)
const isResult = computed(() => state.phase === PHASE.GAME_OVER && state.showResult)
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

    <MenuScreen v-if="isMenu" :best-height="bestHeight" :best-score="bestScore" @play="commands.start" />
    <PauseScreen v-else-if="isPaused" @resume="commands.resume" @menu="commands.toMenu" />
    <ResultScreen v-else-if="isResult" :result="state.result" @restart="commands.restart" @menu="commands.toMenu" />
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
