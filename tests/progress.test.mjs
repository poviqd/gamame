import test from 'node:test'
import assert from 'node:assert/strict'
import {
  BASE_SPEED,
  MAX_SPEED,
  ScoreProgress,
  calcSpeed,
  isPerfectPlacement,
} from '../src/game/progress.js'

function memoryStorage(initial = { bestHeight: 0, bestScore: 0 }) {
  let saved = { ...initial }
  return {
    load: () => ({ ...saved }),
    save: (next) => { saved = { ...next } },
    peek: () => ({ ...saved }),
  }
}

test('точность: попадание в пределах 3% от ширины этажа считается идеальным', () => {
  const support = { x: 170, width: 260 }
  assert.equal(isPerfectPlacement({ x: 190, width: 220 }, support), true)
  assert.equal(isPerfectPlacement({ x: 196.6, width: 220 }, support), true)
  assert.equal(isPerfectPlacement({ x: 183.4, width: 220 }, support), true)
  assert.equal(isPerfectPlacement({ x: 196.7, width: 220 }, support), false)
})

test('очки и серия идеальных попаданий', () => {
  const progress = new ScoreProgress({ storage: memoryStorage() })

  let r = progress.recordPlacement('landed')
  assert.equal(r.pointsAdded, 100)
  assert.equal(r.streak, 0)

  r = progress.recordPlacement('perfect')
  assert.equal(r.pointsAdded, 200)
  assert.equal(r.streak, 1)

  r = progress.recordPlacement('perfect')
  assert.equal(r.pointsAdded, 225)
  assert.equal(r.streak, 2)

  r = progress.recordPlacement('perfect')
  assert.equal(r.pointsAdded, 225)
  assert.equal(r.streak, 3)

  r = progress.recordPlacement('missed')
  assert.equal(r.pointsAdded, 0)
  assert.equal(r.streak, 0)
  assert.equal(r.height, 4)

  r = progress.recordPlacement('perfect')
  assert.equal(r.pointsAdded, 200)
  assert.equal(r.streak, 1)
  assert.equal(r.score, 950)
})

test('кривая скорости: +8% каждые 5 этажей и потолок 420', () => {
  assert.equal(calcSpeed(0), BASE_SPEED)
  assert.equal(calcSpeed(4), BASE_SPEED)
  assert.ok(Math.abs(calcSpeed(5) - 194.4) < 1e-9)
  assert.ok(Math.abs(calcSpeed(10) - 209.952) < 1e-9)
  assert.equal(calcSpeed(60), MAX_SPEED)
  assert.equal(calcSpeed(200), MAX_SPEED)
})

test('рубеж отмечается на каждом десятом этаже', () => {
  const progress = new ScoreProgress({ storage: memoryStorage() })
  for (let i = 1; i <= 9; i++) {
    assert.equal(progress.recordPlacement('landed').milestone, null)
  }
  assert.equal(progress.recordPlacement('landed').milestone, 10)
  assert.equal(progress.recordPlacement('landed').milestone, null)
})

test('рекорд: главная метрика — высота, счёт — при равной высоте', () => {
  const storage = memoryStorage()
  const progress = new ScoreProgress({ storage })

  let res = progress.finishRound()
  assert.equal(res.isNewRecord, false)

  progress.reset()
  for (let i = 0; i < 3; i++) progress.recordPlacement('landed')
  res = progress.finishRound()
  assert.equal(res.isNewRecord, true)
  assert.deepEqual(storage.peek(), { bestHeight: 3, bestScore: 300 })

  progress.reset()
  progress.recordPlacement('perfect')
  progress.recordPlacement('perfect')
  res = progress.finishRound()
  assert.equal(res.isNewRecord, false)
  assert.equal(res.bestHeight, 3)

  progress.reset()
  for (let i = 0; i < 3; i++) progress.recordPlacement('perfect')
  res = progress.finishRound()
  assert.equal(res.isNewRecord, true)
  assert.equal(res.bestScore, 650)

  const reloaded = new ScoreProgress({ storage })
  assert.equal(reloaded.getSnapshot().bestHeight, 3)
  assert.equal(reloaded.getSnapshot().bestScore, 650)
})
