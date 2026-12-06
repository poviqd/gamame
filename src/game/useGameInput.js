import { onBeforeUnmount, onMounted } from 'vue'
import { PHASE } from './constants'
import { keyToCommand, KEY } from './keyBindings'

const INTERACTIVE = 'button, a, input, select, textarea, [role="button"]'

export function useGameInput({ state, commands }) {
  const onKeyDown = (event) => {
    if (event.repeat) return
    if (event.ctrlKey || event.metaKey || event.altKey) return

    const command = keyToCommand(event.code, state.phase)
    if (!command) return

    const inRound = state.phase === PHASE.PLAYING || state.phase === PHASE.DROPPING
    const activation = event.code === KEY.ENTER || event.code === KEY.NUMPAD_ENTER || event.code === KEY.SPACE
    if (!inRound && activation && event.target instanceof Element && event.target.closest(INTERACTIVE)) return

    event.preventDefault()
    commands[command]()
  }

  const onAreaPointerDown = (event) => {
    if (!event.isPrimary) return
    if (event.pointerType === 'mouse' && event.button !== 0) return
    if (event.target instanceof Element && event.target.closest(INTERACTIVE)) return
    commands.drop()
  }

  onMounted(() => window.addEventListener('keydown', onKeyDown))
  onBeforeUnmount(() => window.removeEventListener('keydown', onKeyDown))

  return { onAreaPointerDown }
}
