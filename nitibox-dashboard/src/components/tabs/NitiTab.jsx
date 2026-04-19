import { useState, useEffect, useRef } from 'react'
import { checkNoiseBurst, checkNightLight, createAlert } from '../../utils/alertEngine'
import {
  SOUND_THRESHOLD,
  isLightOn,
  getDensityConfig,
  formatTime,
} from '../../utils/sensorHelpers'
import StatusBadge from '../StatusBadge'

/* ── Shared card shell ─────────────────────────────────── */
function Card({ children, className = '', style = {} }) {
  return (
    <div
      className={`rounded-2xl p-5 ${className}`}
      style={{
        background: '#132044',
        border: '1px solid rgba(36,97,212,0.12)',
        ...style,
      }}
    >
      {children}
    </div>
  )
}

/* ── Compact sensor cards for monitoring panel ─────────── */
function MonitorNoiseCard({ current }) {
  const sound = current?.soundValue ?? 0
  const isAlert = sound > SOUND_THRESHOLD
  const pct = Math.min((sound / 500) * 100, 100)

  return (
    <Card
      className={isAlert ? 'card-glow-red' : ''}
      style={{
        background: '#132044',
        border: isAlert ? '1px solid rgba(239,68,68,0.35)' : '1px solid rgba(36,97,212,0.12)',
      }}
    >
      <div className="flex justify-between items-start mb-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: '#8BA5D4' }}>
            🔊 Noise Level
          </div>
          <div
            className="text-3xl font-bold tabular-nums"
            style={{ color: isAlert ? '#EF4444' : '#E8EEFF' }}
          >
            {sound}
          </div>
        </div>
        <span
          className="text-xs px-2.5 py-1 rounded-full font-medium"
          style={{
            background: isAlert ? 'rgba(239,68,68,0.15)' : 'rgba(34,197,94,0.1)',
            color: isAlert ? '#EF4444' : '#22C55E',
          }}
        >
          {isAlert ? '⚠️ Exceeded' : '✓ Normal'}
        </span>
      </div>

      <div className="relative h-1.5 rounded-full mb-3" style={{ background: 'rgba(255,255,255,0.06)' }}>
        <div
          className="absolute top-0 h-full w-0.5"
          style={{ left: `${(SOUND_THRESHOLD / 500) * 100}%`, background: 'rgba(239,68,68,0.5)' }}
        />
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${pct}%`,
            background: isAlert ? 'linear-gradient(90deg,#F59E0B,#EF4444)' : 'linear-gradient(90deg,#2461D4,#4B80E8)',
          }}
        />
      </div>

      <div className="grid grid-cols-2 gap-2 mt-3">
        <MiniStat label="Raw Value" value={sound} />
        <MiniStat label="Loud Sound" value={current?.loudSound} bool />
      </div>
      <div className="mt-2 text-xs" style={{ color: '#4B6A9A' }}>
        Updated: {formatTime(current?.timestamp)}
      </div>
    </Card>
  )
}

function MonitorLightCard({ current }) {
  const lightVal = current?.lightValue ?? 0
  const on = isLightOn(lightVal)

  return (
    <Card
      style={{
        background: '#132044',
        border: on ? '1px solid rgba(245,158,11,0.25)' : '1px solid rgba(36,97,212,0.12)',
      }}
    >
      <div className="flex justify-between items-start mb-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: '#8BA5D4' }}>
            💡 Light In The Room
          </div>
          <div className="text-3xl font-bold tabular-nums" style={{ color: '#E8EEFF' }}>
            {lightVal}
          </div>
        </div>
        <span
          className="text-xs px-2.5 py-1 rounded-full font-medium"
          style={{
            background: on ? 'rgba(245,158,11,0.15)' : 'rgba(139,165,212,0.08)',
            color: on ? '#F59E0B' : '#8BA5D4',
          }}
        >
          {on ? '💡 ON' : '🌑 OFF'}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 mt-3">
        <MiniStat label="Light Status" value={on ? 'ON' : 'OFF'} />
        <MiniStat label="Sensor Value" value={lightVal} />
      </div>
      <div className="mt-2 text-xs" style={{ color: '#4B6A9A' }}>
        Threshold: 0&lt;val≤150 = ON, val&gt;150 = OFF
      </div>
    </Card>
  )
}

function MonitorDensityCard({ current }) {
  const status = current?.status ?? null
  const cfg = getDensityConfig(status)

  return (
    <Card
      className={cfg.glowClass}
      style={{
        background: '#132044',
        border: `1px solid ${cfg.borderColor}`,
      }}
    >
      <div className="text-xs font-semibold uppercase tracking-widest mb-3" style={{ color: '#8BA5D4' }}>
        📍 Density
      </div>
      <div className="mb-4">
        <StatusBadge status={status} size="md" />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <MiniStat label="Presence" value={current?.presence} bool />
        <MiniStat label="Moving Target" value={current?.movingTarget} bool />
        <MiniStat label="Moving Dist." value={current?.movingDistance != null ? `${current.movingDistance}cm` : '--'} />
        <MiniStat label="Stationary" value={current?.stationaryDistance != null ? `${current.stationaryDistance}cm` : '--'} />
      </div>
      <div className="mt-2 text-xs" style={{ color: '#4B6A9A' }}>
        Updated: {formatTime(current?.timestamp)}
      </div>
    </Card>
  )
}

function MiniStat({ label, value, bool = false }) {
  return (
    <div className="px-2.5 py-2 rounded-lg" style={{ background: 'rgba(255,255,255,0.03)' }}>
      <div className="text-xs mb-0.5" style={{ color: '#4B6A9A' }}>{label}</div>
      {bool ? (
        <div
          className="text-xs font-semibold"
          style={{ color: value ? '#22C55E' : '#4B6A9A' }}
        >
          {value ? 'Yes' : 'No'}
        </div>
      ) : (
        <div className="text-xs font-semibold" style={{ color: '#E8EEFF' }}>{value ?? '--'}</div>
      )}
    </div>
  )
}

/* ── Alert Board ───────────────────────────────────────── */
function AlertCard({ alert, onDismiss }) {
  const isNoise = alert.type === 'noise'

  return (
    <div
      className="alert-card rounded-xl p-4"
      style={{
        background: isNoise ? 'rgba(239,68,68,0.08)' : 'rgba(245,158,11,0.08)',
        border: `1px solid ${isNoise ? 'rgba(239,68,68,0.25)' : 'rgba(245,158,11,0.25)'}`,
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="text-xl mt-0.5">{isNoise ? '📢' : '💡'}</span>
          <div>
            <div className="text-sm font-semibold mb-0.5" style={{ color: '#E8EEFF' }}>
              {alert.room}
            </div>
            <div className="text-xs leading-relaxed" style={{ color: '#8BA5D4' }}>
              {isNoise
                ? 'Noise exceeded threshold — 10+ occurrences in 30s'
                : 'Lights are on with no one in the room'}
            </div>
            <div className="text-xs mt-2" style={{ color: '#4B6A9A' }}>
              {formatTime(alert.time)}
            </div>
          </div>
        </div>
        <button
          onClick={() => onDismiss(alert.id)}
          className="flex-shrink-0 text-xs px-2.5 py-1 rounded-lg transition-all"
          style={{
            background: 'rgba(255,255,255,0.06)',
            color: '#8BA5D4',
            border: '1px solid rgba(255,255,255,0.08)',
          }}
          onMouseEnter={(e) => (e.target.style.background = 'rgba(255,255,255,0.12)')}
          onMouseLeave={(e) => (e.target.style.background = 'rgba(255,255,255,0.06)')}
        >
          Clear
        </button>
      </div>
    </div>
  )
}

function AlertBoard({ alerts, onDismiss, onClearAll }) {
  return (
    <div
      className="rounded-2xl flex flex-col h-full"
      style={{
        background: '#0C1A3A',
        border: '1px solid rgba(36,97,212,0.15)',
        minHeight: '420px',
      }}
    >
      {/* Board header */}
      <div
        className="flex items-center justify-between px-5 py-4 rounded-t-2xl"
        style={{
          background: '#0F1F47',
          borderBottom: '1px solid rgba(36,97,212,0.15)',
        }}
      >
        <div className="flex items-center gap-3">
          <span className="text-base">⚡</span>
          <span className="text-sm font-semibold" style={{ color: '#E8EEFF' }}>
            Action Required
          </span>
          {alerts.length > 0 && (
            <span
              className="text-xs px-2 py-0.5 rounded-full font-bold"
              style={{ background: '#EF4444', color: 'white' }}
            >
              {alerts.length}
            </span>
          )}
        </div>
        {alerts.length > 0 && (
          <button
            onClick={onClearAll}
            className="text-xs transition-all"
            style={{ color: '#4B6A9A' }}
            onMouseEnter={(e) => (e.target.style.color = '#8BA5D4')}
            onMouseLeave={(e) => (e.target.style.color = '#4B6A9A')}
          >
            Clear all
          </button>
        )}
      </div>

      {/* Alert list */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {alerts.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 gap-3">
            <span className="text-3xl">✅</span>
            <span className="text-sm font-medium" style={{ color: '#4B6A9A' }}>
              All clear — No action needed
            </span>
          </div>
        ) : (
          alerts.map((alert) => (
            <AlertCard key={alert.id} alert={alert} onDismiss={onDismiss} />
          ))
        )}
      </div>
    </div>
  )
}

/* ── Niti Tab ──────────────────────────────────────────── */
export default function NitiTab({ current, history }) {
  const [alerts, setAlerts] = useState([])
  const lastNoiseAlertRef = useRef(0)
  const lastLightAlertRef = useRef(0)
  const ALERT_COOLDOWN = 60_000 // 1 min between same-type alerts

  useEffect(() => {
    const now = Date.now()

    // Noise burst check
    if (checkNoiseBurst(history)) {
      if (now - lastNoiseAlertRef.current > ALERT_COOLDOWN) {
        lastNoiseAlertRef.current = now
        setAlerts((prev) => [createAlert('noise', 'Co Working Space'), ...prev])
      }
    }

    // Night light check
    if (checkNightLight(current)) {
      if (now - lastLightAlertRef.current > ALERT_COOLDOWN) {
        lastLightAlertRef.current = now
        setAlerts((prev) => [createAlert('light', 'Co Working Space'), ...prev])
      }
    }
  }, [history, current])

  const dismissAlert = (id) => setAlerts((prev) => prev.filter((a) => a.id !== id))
  const clearAll = () => setAlerts([])

  return (
    <div className="page-enter">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-1 h-5 rounded-full" style={{ background: '#2461D4' }} />
        <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#8BA5D4' }}>
          Niti Dashboard — Co Working Space
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Monitoring panel — left 2/3 */}
        <div className="lg:col-span-2 space-y-5">
          <MonitorNoiseCard current={current} />
          <MonitorLightCard current={current} />
          <MonitorDensityCard current={current} />
        </div>

        {/* Alert board — right 1/3 */}
        <div className="lg:col-span-1">
          <AlertBoard alerts={alerts} onDismiss={dismissAlert} onClearAll={clearAll} />
        </div>
      </div>
    </div>
  )
}
