export const NOISE_BURST_COUNT = 10
export const NOISE_BURST_WINDOW_MS = 30000

export function checkNoiseBurst(history) {
  const now = Date.now()
  const recentLoud = history.filter(
    (h) => h.loudSound === true && now - h.timestamp <= NOISE_BURST_WINDOW_MS
  )
  return recentLoud.length >= NOISE_BURST_COUNT
}

export function checkNightLight(current) {
  if (!current) return false
  const hour = new Date().getHours()
  const isNight = hour >= 23 || hour < 5
  const lightOn = current.lightValue > 0 && current.lightValue <= 150
  const empty = !current.presence
  return isNight && lightOn && empty
}

export function createAlert(type, room) {
  return {
    id: `${type}-${Date.now()}`,
    type,
    room,
    time: Date.now(),
  }
}
