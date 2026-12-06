import {
  MAX_FRAME_DT,
  MAX_MISSES,
  PHASE,
  RESTART_LOCK_MS,
  RESULT_DELAY_MS,
} from './constants.js'

const isRoundActive = (phase) => phase === PHASE.PLAYING || phase === PHASE.DROPPING

export class GameFlow {
  constructor(model, options = {}) {
    this.model = model
    this.maxMisses = options.maxMisses ?? MAX_MISSES
    this.onChange = options.onChange ?? (() => {})
    this.onReset = options.onReset ?? (() => {})
    this.now = options.now ?? (() => performance.now())

    this.state = {
      phase: PHASE.MENU,
      pausedFrom: null,
      misses: 0,
      showResult: false,
      result: null,
    }
    this.gameOverAt = 0
    this.resultTimer = null
  }

  _set(patch) {
    Object.assign(this.state, patch)
    this.onChange({ ...this.state })
  }

  _clearTimer() {
    if (this.resultTimer !== null) {
      clearTimeout(this.resultTimer)
      this.resultTimer = null
    }
  }

  _freshRound() {
    this._clearTimer()
    this.model.reset()
    this.onReset()
  }

  get isActive() {
    return isRoundActive(this.state.phase)
  }


  get canRestart() {
    return (
      this.state.phase === PHASE.GAME_OVER &&
      this.state.showResult &&
      this.now() - this.gameOverAt >= RESULT_DELAY_MS + RESTART_LOCK_MS
    )
  }


  start() {
    if (this.state.phase !== PHASE.MENU) return false
    this._freshRound()
    this._set({ phase: PHASE.PLAYING, pausedFrom: null, misses: 0, showResult: false, result: null })
    return true
  }


  restart() {
    if (!this.canRestart) return false
    this._freshRound()
    this._set({ phase: PHASE.PLAYING, pausedFrom: null, misses: 0, showResult: false, result: null })
    return true
  }


  drop() {
    if (this.state.phase !== PHASE.PLAYING) return false
    if (!this.model.drop()) return false
    this._set({ phase: PHASE.DROPPING })
    return true
  }


  pause() {
    if (!this.isActive) return false
    this._set({ phase: PHASE.PAUSED, pausedFrom: this.state.phase })
    return true
  }


  resume() {
    if (this.state.phase !== PHASE.PAUSED) return false
    this._set({ phase: this.state.pausedFrom ?? PHASE.PLAYING, pausedFrom: null })
    return true
  }

  togglePause() {
    return this.state.phase === PHASE.PAUSED ? this.resume() : this.pause()
  }


  toMenu() {
    const { phase } = this.state
    const fromResult = phase === PHASE.GAME_OVER && this.state.showResult
    if (phase !== PHASE.PAUSED && !fromResult) return false
    this._freshRound()
    this._set({ phase: PHASE.MENU, pausedFrom: null, misses: 0, showResult: false, result: null })
    return true
  }


  tick(dt) {
    if (!this.isActive) return
    const step = Math.min(Math.max(dt, 0), MAX_FRAME_DT)
    const placement = this.model.update(step)
    if (placement) this._onPlacement(placement)
  }

  _onPlacement({ outcome }) {
    const misses = this.state.misses + (outcome === 'missed' ? 1 : 0)
    if (misses >= this.maxMisses) {
      this._gameOver(misses)
    } else {
      this._set({ phase: PHASE.PLAYING, misses })
    }
  }

  _gameOver(misses) {
    const result = this.model.finishRound()
    this.gameOverAt = this.now()
    this._set({ phase: PHASE.GAME_OVER, misses, result, showResult: false })
    this._clearTimer()
    this.resultTimer = setTimeout(() => {
      this.resultTimer = null
      this._set({ showResult: true })
    }, RESULT_DELAY_MS)
  }

  dispose() {
    this._clearTimer()
  }
}
