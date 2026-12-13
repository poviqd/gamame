export const PERFECT_THRESHOLD = 0.03
export const BASE_FLOOR_POINTS = 100
export const PERFECT_BONUS_POINTS = 100
export const STREAK_BONUS_POINTS = 25
export const MILESTONE_STEP = 10

export const BASE_SPEED = 180
export const SPEED_STEP_FLOORS = 5
export const SPEED_MULTIPLIER = 1.08
export const MAX_SPEED = 420

const RECORD_KEY = 'gamame:record'
const EMPTY_RECORD = { bestHeight: 0, bestScore: 0 }
const EPSILON = 1e-9

function normalizeRecord(raw) {
    if (!raw || typeof raw !== 'object')
        return {...EMPTY_RECORD}
    const bestHeight = Number.isFinite(raw.bestHeight) && raw.bestHeight >= 0 ? Math.floor(raw.bestHeight) : 0
    const bestScore = Number.isFinite(raw.bestScore) && raw.bestScore >= 0 ? Math.floor(raw.bestScore) : 0
    return {bestHeight, bestScore}
}

export function createLocalRecordStorage(key = RECORD_KEY) {
    return {
        load() {
            try{
                if (typeof localStorage === 'undefined') return { ...EMPTY_RECORD }
                const raw = localStorage.getItem(key)
                return raw ? normalizeRecord(JSON.parse(raw)) : { ...EMPTY_RECORD}
            } catch {
                return { ...EMPTY_RECORD }
            }
        },
        save(record) {
            try {
                if (typeof localStorage === 'undefined') return
                localStorage.setItem(key, JSON.stringify(normalizeRecord(record)))
            } catch {
                return
            }   
        }
    }
}

export function isPerfectPlacement(floor, support, threshold = PERFECT_THRESHOLD) {
    // x левый край блока по горизонтали
    const floorCenter = floor.x + floor.width / 2;
    const supportCenter = support.x + support.width / 2;
    return Math.abs(floorCenter - supportCenter) < floor.width * threshold + EPSILON 
}

export function calcSpeed(height) {
    const steps = Math.floor(Math.max(0, height) / SPEED_STEP_FLOORS)
    return Math.min(MAX_SPEED, BASE_SPEED * SPEED_MULTIPLIER ** steps)
}

export function isBetterRecord(candidate, current) {
    if (candidate.height !== current.height)
        return candidate.height > current.height
    return candidate.score > current.score
}

export class ScoreProgress {
    constructor(options = {}) {
        this.storage = options.storage ?? createLocalRecordStorage()
        this.record = this.storage.load()
        this.reset()
    }

    reset() {
        this.height = 0
        this.score = 0
        this.streak = 0
        this.speed = BASE_SPEED
        return this.getSnapshot()
    }

    recordPlacement(outcome) {
        if (outcome === 'missed') {
            this.streak = 0
            return {
                outcome,
                pointsAdded: 0,
                streak: 0,
                milestone: null,
                height: this.height,
                score: this.score,
                speed: this.speed 
            }
        }
 
        this.height += 1
        let pointsAdded = BASE_FLOOR_POINTS

        if (outcome === 'perfect') {
            this.streak += 1
            const streakBonus = this.streak >= 2 ? STREAK_BONUS_POINTS : 0
            pointsAdded += PERFECT_BONUS_POINTS + streakBonus
        } else {
            this.streak = 0
        }

        this.score += pointsAdded
        this.speed = calcSpeed(this.height)
        const milestone = this.height % MILESTONE_STEP === 0 ? this.height : null

        return {
            outcome,
            pointsAdded,
            streak: this.streak,
            milestone,
            height: this.height,
            score: this.score,
            speed: this.speed,
        }
    }

    finishRound() {
        const candidate = {height: this.height, score: this.score}
        const isNewRecord = isBetterRecord(candidate, {
            height: this.record.bestHeight,
            score: this.record.bestScore,
        })

        if (isNewRecord) {
            this.record = {bestHeight: this.height, bestScore: this.score}
            this.storage.save(this.record)
        }

        return {
            height: this.height,
            score: this.score,
            bestHeight: this.record.bestHeight,
            bestScore: this.record.bestScore,
            isNewRecord,
        }
    }
    getSnapshot() {
        return {
            height: this.height,
            score: this.score,
            streak: this.streak,
            speed: this.speed,
            bestHeight: this.record.bestHeight,
            bestScore: this.record.bestScore,
        }
    }

}