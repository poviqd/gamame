import { onBeforeUnmount, ref, watch } from 'vue'
import { CAMERA_STIFFNESS } from './config'

export function useCamera(targetY, paused, floorCount) {
  const cameraY = ref(0)
  let frame = 0
  let lastTime = 0

  const step = (now) => {
    const dt = Math.min(0.05, (now - lastTime) / 1000)
    lastTime = now
    if (!paused.value) {
      const diff = targetY.value - cameraY.value
      if (Math.abs(diff) < 0.05) {
        cameraY.value = targetY.value
        frame = 0
        return
      }
      cameraY.value += diff * (1 - Math.exp(-dt * CAMERA_STIFFNESS))
    }
    frame = requestAnimationFrame(step)
  }

  const kick = () => {
    if (frame) return
    lastTime = performance.now()
    frame = requestAnimationFrame(step)
  }

  watch([targetY, paused], kick, { immediate: true })
  watch(floorCount, (count) => {
    if (count === 0) cameraY.value = 0
  })
  onBeforeUnmount(() => cancelAnimationFrame(frame))

  return cameraY
}
