const listeners = new Map()

export function on(type, handler) {
  if (!listeners.has(type)) listeners.set(type, new Set())
  listeners.get(type).add(handler)
  return () => {
    const set = listeners.get(type)
    if (set) set.delete(handler)
  }
}

export function emit(type, payload = {}) {
  const set = listeners.get(type)
  if (!set) return
  for (const handler of [...set]) handler(payload)
}

export const feedback = {
  drop: (rect) => emit('drop', rect),
  land: (rect) => emit('land', rect),
  perfect: (rect) => emit('perfect', rect),
  miss: (rect) => emit('miss', rect),
  reset: () => emit('reset'),
  on,
}
