export const SOUND_THRESHOLD = 350
export const LIGHT_ON_MAX = 150

export function isLightOn(lightValue) {
  return lightValue > 0 && lightValue <= LIGHT_ON_MAX
}

export function isSoundAlert(soundValue) {
  return soundValue > SOUND_THRESHOLD
}

export function getDensityConfig(status) {
  switch (status) {
    case 'Available':
      return {
        color: '#22C55E',
        bgColor: 'rgba(34,197,94,0.1)',
        borderColor: 'rgba(34,197,94,0.25)',
        glowClass: 'card-glow-green',
        emoji: '🟢',
        label: 'Available',
        desc: 'Room is empty. Good time to go!',
        dotColor: '#22C55E',
      }
    case 'Moderately Busy':
      return {
        color: '#3B82F6',
        bgColor: 'rgba(59,130,246,0.1)',
        borderColor: 'rgba(59,130,246,0.25)',
        glowClass: 'card-glow-blue',
        emoji: '🔵',
        label: 'Moderately Busy',
        desc: 'A few people are there.',
        dotColor: '#3B82F6',
      }
    case 'Very Busy':
      return {
        color: '#EF4444',
        bgColor: 'rgba(239,68,68,0.1)',
        borderColor: 'rgba(239,68,68,0.3)',
        glowClass: 'card-glow-red',
        emoji: '🔴',
        label: 'Very Busy',
        desc: 'Room is full and active.',
        dotColor: '#EF4444',
      }
    default:
      return {
        color: '#8BA5D4',
        bgColor: 'rgba(139,165,212,0.08)',
        borderColor: 'rgba(139,165,212,0.15)',
        glowClass: '',
        emoji: '⚪',
        label: 'Connecting...',
        desc: 'Waiting for data.',
        dotColor: '#8BA5D4',
      }
  }
}

export function formatTime(timestamp) {
  if (!timestamp) return '--:--:--'
  return new Date(timestamp).toLocaleTimeString('th-TH', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
}

export function formatTimeShort(timestamp) {
  if (!timestamp) return '--:--'
  return new Date(timestamp).toLocaleTimeString('th-TH', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
}
