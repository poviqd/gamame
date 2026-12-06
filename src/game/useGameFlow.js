import { computed, onBeforeUnmount, onMounted, reactive, watch } from 'vue'
import { GameFlow } from './GameFlow'
import { PHASE } from './constants'
import { feedback } from '../scene/feedbackBus'

export function useGameFlow(model) {
  const state = reactive({
    phase: PHASE.MENU,
    pausedFrom: null,
    misses: 0,
    showResult: false,
    result: null,
  })

  const flow = new GameFlow(model, {
    onChange: (next) => Object.assign(state, next),
    onReset: () => feedback.reset(),
  })

  let frame = 0
  let last = 0

  const loop = (now) => {
    flow.tick((now - last) / 1000)
    last = now
    frame = flow.isActive ? requestAnimationFrame(loop) : 0
  }

  const stopLoop = () => {
    if (frame) cancelAnimationFrame(frame)
    frame = 0
  }

  watch(
    () => state.phase,
    (phase) => {
      const active = phase === PHASE.PLAYING || phase === PHASE.DROPPING
      if (active && !frame) {
        last = performance.now()
        frame = requestAnimationFrame(loop)
      } else if (!active) {
        stopLoop()
      }
    },
  )

  const onVisibility = () => {
    if (document.hidden) flow.pause()
  }
  onMounted(() => document.addEventListener('visibilitychange', onVisibility))
  onBeforeUnmount(() => {
    document.removeEventListener('visibilitychange', onVisibility)
    stopLoop()
    flow.dispose()
  })

  const commands = {
    start: () => flow.start(),
    drop: () => flow.drop(),
    pause: () => flow.pause(),
    resume: () => flow.resume(),
    restart: () => flow.restart(),
    toMenu: () => flow.toMenu(),
  }

  return {
    state,
    commands,
    inRound: computed(() => state.phase === PHASE.PLAYING || state.phase === PHASE.DROPPING),
  }
}
