import { ref } from 'vue'
import { on } from './feedbackBus'

const STORAGE_KEY = 'gamame:sound'
const AUDIO_BASE = `${import.meta.env.BASE_URL}assets/audio/`

const SOUND_PATHS = {
  drop: `${AUDIO_BASE}drop.ogg`,
  land: `${AUDIO_BASE}land.ogg`,
  perfect: `${AUDIO_BASE}perfect.ogg`,
  miss: `${AUDIO_BASE}miss.ogg`,
}

const SOUND_VOLUMES = {
  drop: 0.65,
  land: 0.8,
  perfect: 0.85,
  miss: 0.85,
}

function readInitialState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved === null ? true : saved === '1'
  } catch {
    return true
  }
}

export const soundEnabled = ref(readInitialState())

let audioPaused = false
const activeAudios = new Set()
const preloaded = []

function preloadAll() {
  if (preloaded.length) return
  Object.values(SOUND_PATHS).forEach((src) => {
    const audio = new Audio(src)
    audio.preload = 'auto'
    preloaded.push(audio)
  })
}

function stopAll() {
  activeAudios.forEach((audio) => {
    audio.pause()
    audio.currentTime = 0
  })
  activeAudios.clear()
}

function play(name) {
  const src = SOUND_PATHS[name]
  if (!soundEnabled.value || audioPaused || !src) return
  const audio = new Audio(src)
  audio.volume = SOUND_VOLUMES[name] ?? 0.8
  const cleanup = () => activeAudios.delete(audio)
  audio.addEventListener('ended', cleanup, { once: true })
  audio.addEventListener('error', cleanup, { once: true })
  activeAudios.add(audio)
  audio.play().catch(cleanup)
}

export function setSoundEnabled(value) {
  const next = Boolean(value)
  soundEnabled.value = next
  try {
    localStorage.setItem(STORAGE_KEY, next ? '1' : '0')
  } catch {}
  if (!next) stopAll()
}

export function toggleSound() {
  setSoundEnabled(!soundEnabled.value)
}

export function setAudioPaused(paused) {
  audioPaused = Boolean(paused)
  if (audioPaused) {
    activeAudios.forEach((audio) => audio.pause())
  } else if (soundEnabled.value) {
    activeAudios.forEach((audio) => {
      if (audio.paused && audio.currentTime > 0 && !audio.ended) {
        audio.play().catch(() => activeAudios.delete(audio))
      }
    })
  }
}

export function startFeedbackSound() {
  preloadAll()
  const offs = [
    on('drop', () => play('drop')),
    on('land', () => play('land')),
    on('perfect', () => play('perfect')),
    on('miss', () => play('miss')),
    on('reset', stopAll),
  ]
  return () => {
    offs.forEach((off) => off())
    stopAll()
  }
}