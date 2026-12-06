import { PHASE } from './constants.js'

export const KEY = Object.freeze({
  SPACE: 'Space',
  ENTER: 'Enter',
  NUMPAD_ENTER: 'NumpadEnter',
  P: 'KeyP',
  ESCAPE: 'Escape',
})

export function keyToCommand(code, phase) {
  const inRound = phase === PHASE.PLAYING || phase === PHASE.DROPPING

  switch (code) {
    case KEY.SPACE:
      return inRound ? 'drop' : null

    case KEY.ENTER:
    case KEY.NUMPAD_ENTER:
      if (phase === PHASE.MENU) return 'start'
      if (phase === PHASE.GAME_OVER) return 'restart'
      if (inRound) return 'drop'
      return null

    case KEY.P:
    case KEY.ESCAPE:
      if (inRound) return 'pause'
      if (phase === PHASE.PAUSED) return 'resume'
      return null

    default:
      return null
  }
}
