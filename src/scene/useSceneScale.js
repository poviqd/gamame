import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { MIN_VISIBLE_HEIGHT, WORLD_WIDTH } from './config'

export function useSceneScale(target) {
  const width = ref(WORLD_WIDTH)
  const height = ref(MIN_VISIBLE_HEIGHT)
  let observer = null

  onMounted(() => {
    const el = target.value
    if (!el) return
    const measure = () => {
      width.value = el.clientWidth || WORLD_WIDTH
      height.value = el.clientHeight || MIN_VISIBLE_HEIGHT
    }
    measure()
    observer = new ResizeObserver(measure)
    observer.observe(el)
  })

  onBeforeUnmount(() => {
    if (observer) observer.disconnect()
  })

  const scale = computed(() =>
    Math.max(0.05, Math.min(width.value / WORLD_WIDTH, height.value / MIN_VISIBLE_HEIGHT)),
  )
  const visibleHeight = computed(() => height.value / scale.value)

  return { width, height, scale, visibleHeight }
}
