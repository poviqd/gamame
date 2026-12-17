export const STATS_KEY = 'gamame:stats'
export const MAX_HISTORY = 10

const EMPTY_STATS = {
  gamesPlayed: 0,
  totalFloors: 0,
  totalPerfects: 0,
  totalMisses: 0,
  totalScore: 0,
  bestStreak: 0,
  history: [],
}

function toNonNegInt(value) {
  return Number.isFinite(value) && value >= 0 ? Math.floor(value) : 0
}

function calcPercent(part, total) {
  if (total <= 0) return 0
  return Math.round((part / total) * 100)
}

function calcAverage(total, count) {
  if (count <= 0) return 0
  return Math.round((total / count) * 10) / 10
}

function normalizeEntry(raw, fallbackId) {
  if (!raw || typeof raw !== 'object') return null
  return {
    id: toNonNegInt(raw.id) || fallbackId,
    height: toNonNegInt(raw.height),
    score: toNonNegInt(raw.score),
    perfects: toNonNegInt(raw.perfects),
    misses: toNonNegInt(raw.misses),
    maxStreak: toNonNegInt(raw.maxStreak),
    accuracy: Math.min(100, toNonNegInt(raw.accuracy)),
  }
}

export function normalizeStats(raw) {
  if (!raw || typeof raw !== 'object') {
    return { ...EMPTY_STATS, history: [] }
  }

  const rawHistory = Array.isArray(raw.history) ? raw.history : []
  const history = rawHistory
    .slice(0, MAX_HISTORY)
    .map((item, idx) => normalizeEntry(item, idx + 1))
    .filter(Boolean)

  return {
    gamesPlayed: toNonNegInt(raw.gamesPlayed),
    totalFloors: toNonNegInt(raw.totalFloors),
    totalPerfects: toNonNegInt(raw.totalPerfects),
    totalMisses: toNonNegInt(raw.totalMisses),
    totalScore: toNonNegInt(raw.totalScore),
    bestStreak: toNonNegInt(raw.bestStreak),
    history,
  }
}

export function createLocalStatsStorage(key = STATS_KEY) {
  return {
    load() {
      try {
        if (typeof localStorage === 'undefined') return normalizeStats(null)
        const raw = localStorage.getItem(key)
        return raw ? normalizeStats(JSON.parse(raw)) : normalizeStats(null)
      } catch {
        return normalizeStats(null)
      }
    },
    save(stats) {
      try {
        if (typeof localStorage === 'undefined') return
        localStorage.setItem(key, JSON.stringify(normalizeStats(stats)))
      } catch {
        return
      }
    },
  }
}

export class StatsTracker {
  constructor(options = {}) {
    this.storage = options.storage ?? createLocalStatsStorage()
    this.data = normalizeStats(this.storage.load())
    this.resetRound()
  }

  resetRound() {
    this.roundFloors = 0
    this.roundPerfects = 0
    this.roundMisses = 0
    this.roundStreak = 0
    this.roundMaxStreak = 0
  }

  recordPlacement(outcome) {
    if (outcome === 'missed') {
      this.roundMisses += 1
      this.roundStreak = 0
      return
    }

    if (outcome === 'perfect') {
      this.roundFloors += 1
      this.roundPerfects += 1
      this.roundStreak += 1
      if (this.roundStreak > this.roundMaxStreak) {
        this.roundMaxStreak = this.roundStreak
      }
      return
    }

    if (outcome === 'landed') {
      this.roundFloors += 1
      this.roundStreak = 0
    }
  }

  finishRound({ height, score } = {}) {
    const finalHeight = toNonNegInt(height ?? this.roundFloors)
    const finalScore = toNonNegInt(score ?? 0)
    const roundAccuracy = calcPercent(this.roundFloors, this.roundFloors + this.roundMisses)

    this.data.gamesPlayed += 1
    this.data.totalFloors += this.roundFloors
    this.data.totalPerfects += this.roundPerfects
    this.data.totalMisses += this.roundMisses
    this.data.totalScore += finalScore
    this.data.bestStreak = Math.max(this.data.bestStreak, this.roundMaxStreak)

    const entry = {
      id: this.data.gamesPlayed,
      height: finalHeight,
      score: finalScore,
      perfects: this.roundPerfects,
      misses: this.roundMisses,
      maxStreak: this.roundMaxStreak,
      accuracy: roundAccuracy,
    }

    this.data.history = [entry, ...this.data.history].slice(0, MAX_HISTORY)
    this.storage.save(this.data)
    this.resetRound()

    return entry
  }

  clear() {
    this.data = normalizeStats(null)
    this.resetRound()
    this.storage.save(this.data)
    return this.getSummary()
  }

  getSummary() {
    const { gamesPlayed, totalFloors, totalPerfects, totalMisses, totalScore, bestStreak, history } = this.data

    return {
      gamesPlayed,
      totalFloors,
      totalPerfects,
      totalMisses,
      totalScore,
      bestStreak,
      accuracy: calcPercent(totalFloors, totalFloors + totalMisses),
      perfectRate: calcPercent(totalPerfects, totalFloors),
      averageHeight: calcAverage(totalFloors, gamesPlayed),
      averageScore: calcAverage(totalScore, gamesPlayed),
      history: history.map((item) => ({ ...item })),
    }
  }
}