import test from 'node:test'
import assert from 'node:assert/strict'
import { GameFlow } from '../src/game/GameFlow.js'
import { keyToCommand } from '../src/game/keyBindings.js'
import { PHASE, RESULT_DELAY_MS, RESTART_LOCK_MS, MAX_FRAME_DT } from '../src/game/constants.js'

function fakeModel() {
  const m = {
    calls: [],
    canDrop: true,
    nextPlacement: null,
    lastDt: null,
    reset() { m.calls.push('reset') },
    drop() { m.calls.push('drop'); return m.canDrop },
    update(dt) { m.lastDt = dt; const p = m.nextPlacement; m.nextPlacement = null; return p },
    finishRound() { m.calls.push('finish'); return { height: 2, score: 300, bestHeight: 2, bestScore: 300, isNewRecord: true } },
  }
  return m
}

function setup() {
  let t = 0
  const model = fakeModel()
  const resets = []
  const flow = new GameFlow(model, { now: () => t, onReset: () => resets.push(t) })
  return { flow, model, resets, advance: (ms) => { t += ms } }
}

const land = (model, outcome) => { model.nextPlacement = { outcome } }

test('старт: menu → playing, модель сброшена', () => {
  const { flow, model } = setup()
  assert.equal(flow.state.phase, PHASE.MENU)
  assert.equal(flow.start(), true)
  assert.equal(flow.state.phase, PHASE.PLAYING)
  assert.deepEqual(model.calls, ['reset'])
  assert.equal(flow.start(), false, 'повторный start игнорируется')
})

test('drop принимается только в playing и не принимается повторно в полёте', () => {
  const { flow, model } = setup()
  assert.equal(flow.drop(), false, 'в меню нельзя')
  flow.start()
  assert.equal(flow.drop(), true)
  assert.equal(flow.state.phase, PHASE.DROPPING)
  assert.equal(flow.drop(), false, 'второй сброс в полёте отклонён')
  assert.equal(model.calls.filter((c) => c === 'drop').length, 1)
})

test('если модель отказалась сбрасывать — фаза не меняется', () => {
  const { flow, model } = setup()
  flow.start()
  model.canDrop = false
  assert.equal(flow.drop(), false)
  assert.equal(flow.state.phase, PHASE.PLAYING)
})

test('успешная установка возвращает в playing, промахи не растут', () => {
  const { flow, model } = setup()
  flow.start(); flow.drop()
  land(model, 'perfect'); flow.tick(0.016)
  assert.equal(flow.state.phase, PHASE.PLAYING)
  assert.equal(flow.state.misses, 0)
})

test('промах увеличивает счётчик; третий промах — gameOver', () => {
  const { flow, model } = setup()
  flow.start()
  for (let i = 1; i <= 2; i++) {
    flow.drop(); land(model, 'missed'); flow.tick(0.016)
    assert.equal(flow.state.misses, i)
    assert.equal(flow.state.phase, PHASE.PLAYING)
  }
  flow.drop(); land(model, 'missed'); flow.tick(0.016)
  assert.equal(flow.state.phase, PHASE.GAME_OVER)
  assert.equal(flow.state.misses, 3)
  assert.equal(flow.state.result.height, 2)
  assert.ok(model.calls.includes('finish'))
})

test('в gameOver ввод сброса и движение прекращены', () => {
  const { flow, model } = setup()
  flow.start()
  for (let i = 0; i < 3; i++) { flow.drop(); land(model, 'missed'); flow.tick(0.016) }
  model.lastDt = null
  assert.equal(flow.drop(), false)
  flow.tick(0.016)
  assert.equal(model.lastDt, null, 'update не вызывался')
})

test('пауза замораживает tick и запоминает фазу; resume возвращает её', () => {
  const { flow, model } = setup()
  flow.start(); flow.drop()
  assert.equal(flow.pause(), true)
  assert.equal(flow.state.phase, PHASE.PAUSED)
  assert.equal(flow.state.pausedFrom, PHASE.DROPPING)
  model.lastDt = null
  flow.tick(0.016)
  assert.equal(model.lastDt, null, 'во время паузы update не вызывается')
  assert.equal(flow.drop(), false, 'во время паузы сброс не принимается')
  assert.equal(flow.resume(), true)
  assert.equal(flow.state.phase, PHASE.DROPPING, 'вернулись в полёт, а не в playing')
})

test('pause из playing возвращает в playing; pause вне раунда отклонена', () => {
  const { flow } = setup()
  assert.equal(flow.pause(), false, 'в меню')
  flow.start(); flow.pause(); flow.resume()
  assert.equal(flow.state.phase, PHASE.PLAYING)
  assert.equal(flow.resume(), false, 'resume без паузы')
})

test('togglePause переключает', () => {
  const { flow } = setup()
  flow.start()
  flow.togglePause(); assert.equal(flow.state.phase, PHASE.PAUSED)
  flow.togglePause(); assert.equal(flow.state.phase, PHASE.PLAYING)
})

test('dt ограничивается MAX_FRAME_DT', () => {
  const { flow, model } = setup()
  flow.start()
  flow.tick(5)
  assert.equal(model.lastDt, MAX_FRAME_DT)
  flow.tick(-1)
  assert.equal(model.lastDt, 0)
})

test('экран результата появляется с задержкой, restart — с защитной паузой', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const { flow, model, advance } = setup()
  flow.start()
  for (let i = 0; i < 3; i++) { flow.drop(); land(model, 'missed'); flow.tick(0.016) }

  assert.equal(flow.state.showResult, false)
  assert.equal(flow.toMenu(), false, 'в меню нельзя, пока результат не показан')
  assert.equal(flow.restart(), false)

  t.mock.timers.tick(RESULT_DELAY_MS); advance(RESULT_DELAY_MS)
  assert.equal(flow.state.showResult, true)
  assert.equal(flow.restart(), false, 'защита от случайного нажатия')

  advance(RESTART_LOCK_MS)
  assert.equal(flow.restart(), true)
  assert.equal(flow.state.phase, PHASE.PLAYING)
  assert.equal(flow.state.misses, 0)
  assert.equal(flow.state.result, null)
})

test('toMenu из паузы и из результата сбрасывает модель и эффекты', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const { flow, model, resets, advance } = setup()
  flow.start(); flow.pause()
  assert.equal(flow.toMenu(), true)
  assert.equal(flow.state.phase, PHASE.MENU)
  assert.equal(resets.length, 2, 'onReset: старт + выход в меню')

  flow.start()
  for (let i = 0; i < 3; i++) { flow.drop(); land(model, 'missed'); flow.tick(0.016) }
  t.mock.timers.tick(RESULT_DELAY_MS); advance(RESULT_DELAY_MS)
  assert.equal(flow.toMenu(), true)
  assert.equal(flow.state.phase, PHASE.MENU)
})

test('restart во время ожидания результата не оставляет «висящего» таймера', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const { flow, model, advance } = setup()
  flow.start()
  for (let i = 0; i < 3; i++) { flow.drop(); land(model, 'missed'); flow.tick(0.016) }
  advance(RESULT_DELAY_MS + RESTART_LOCK_MS)
  t.mock.timers.tick(RESULT_DELAY_MS)
  flow.restart()
  t.mock.timers.tick(5000)
  assert.equal(flow.state.showResult, false)
})

test('клавиши → команды', () => {
  assert.equal(keyToCommand('Space', PHASE.PLAYING), 'drop')
  assert.equal(keyToCommand('Space', PHASE.MENU), null)
  assert.equal(keyToCommand('Space', PHASE.PAUSED), null)
  assert.equal(keyToCommand('Enter', PHASE.MENU), 'start')
  assert.equal(keyToCommand('Enter', PHASE.PLAYING), 'drop')
  assert.equal(keyToCommand('Enter', PHASE.GAME_OVER), 'restart')
  assert.equal(keyToCommand('Enter', PHASE.PAUSED), null)
  assert.equal(keyToCommand('KeyP', PHASE.PLAYING), 'pause')
  assert.equal(keyToCommand('Escape', PHASE.DROPPING), 'pause')
  assert.equal(keyToCommand('KeyP', PHASE.PAUSED), 'resume')
  assert.equal(keyToCommand('Escape', PHASE.PAUSED), 'resume')
  assert.equal(keyToCommand('Escape', PHASE.MENU), null)
  assert.equal(keyToCommand('KeyA', PHASE.PLAYING), null)
})
