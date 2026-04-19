import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts'
import {
  SOUND_THRESHOLD,
  isLightOn,
  getDensityConfig,
  formatTime,
  formatTimeShort,
} from '../../utils/sensorHelpers'
import StatusBadge from '../StatusBadge'

function SectionLabel({ children }) {
  return (
    <div className="flex items-center gap-3 mb-6">
      <div className="w-1 h-5 rounded-full" style={{ background: '#2461D4' }} />
      <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#8BA5D4' }}>
        {children}
      </span>
    </div>
  )
}

function Card({ children, className = '', style = {} }) {
  return (
    <div
      className={`rounded-2xl p-6 transition-all duration-300 ${className}`}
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

function CardLabel({ icon, title }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <span className="text-lg">{icon}</span>
      <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#8BA5D4' }}>
        {title}
      </span>
    </div>
  )
}

/* ── Noise Card ────────────────────────────────────────── */
function NoiseCard({ current }) {
  const sound = current?.soundValue ?? 0
  const isAlert = sound > SOUND_THRESHOLD
  const pct = Math.min((sound / 500) * 100, 100)
  const thresholdPct = (SOUND_THRESHOLD / 500) * 100

  return (
    <Card
      className={isAlert ? 'card-glow-red' : ''}
      style={{
        background: '#132044',
        border: isAlert
          ? '1px solid rgba(239,68,68,0.35)'
          : '1px solid rgba(36,97,212,0.12)',
      }}
    >
      <CardLabel icon="🔊" title="Noise Level" />

      <div
        className="text-5xl font-bold tabular-nums mb-1 transition-all duration-300 value-flash"
        style={{ color: isAlert ? '#EF4444' : '#E8EEFF' }}
      >
        {sound}
      </div>
      <div className="text-xs mb-5" style={{ color: '#8BA5D4' }}>
        Raw ADC value
      </div>

      {/* Progress bar */}
      <div className="relative h-2 rounded-full mb-3" style={{ background: 'rgba(255,255,255,0.06)' }}>
        {/* Threshold marker */}
        <div
          className="absolute top-0 h-full w-0.5 rounded-full"
          style={{ left: `${thresholdPct}%`, background: 'rgba(239,68,68,0.6)', zIndex: 2 }}
        />
        {/* Fill */}
        <div
          className="bar-fill h-full rounded-full transition-all duration-500"
          style={{
            width: `${pct}%`,
            background: isAlert
              ? 'linear-gradient(90deg, #F59E0B, #EF4444)'
              : 'linear-gradient(90deg, #2461D4, #4B80E8)',
          }}
        />
      </div>

      <div className="flex justify-between items-center">
        <span className="text-xs" style={{ color: '#8BA5D4' }}>0</span>
        <span
          className="text-xs font-medium px-2 py-0.5 rounded-full"
          style={{
            background: isAlert ? 'rgba(239,68,68,0.15)' : 'rgba(36,97,212,0.12)',
            color: isAlert ? '#EF4444' : '#8BA5D4',
          }}
        >
          Threshold: {SOUND_THRESHOLD}
        </span>
        <span className="text-xs" style={{ color: '#8BA5D4' }}>500</span>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <span
          className="w-2 h-2 rounded-full"
          style={{
            backgroundColor: isAlert ? '#EF4444' : '#22C55E',
            boxShadow: isAlert ? '0 0 6px #EF4444' : '0 0 6px #22C55E',
          }}
        />
        <span
          className="text-xs font-medium"
          style={{ color: isAlert ? '#EF4444' : '#22C55E' }}
        >
          {isAlert ? '⚠️ Threshold Exceeded' : 'Normal'}
        </span>
      </div>

      <div className="mt-3 text-xs" style={{ color: '#4B6A9A' }}>
        Updated: {formatTime(current?.timestamp)}
      </div>
    </Card>
  )
}

/* ── Light Card ────────────────────────────────────────── */
function LightCard({ current }) {
  const lightVal = current?.lightValue ?? 0
  const on = isLightOn(lightVal)

  return (
    <Card
      style={{
        background: '#132044',
        border: on
          ? '1px solid rgba(245,158,11,0.25)'
          : '1px solid rgba(36,97,212,0.12)',
      }}
    >
      <CardLabel icon="💡" title="Light In The Room" />

      {/* Big light visual */}
      <div className="flex flex-col items-center py-4">
        <div
          className="text-6xl mb-3 transition-all duration-500"
          style={{
            filter: on
              ? 'drop-shadow(0 0 16px rgba(245,158,11,0.9)) drop-shadow(0 0 32px rgba(245,158,11,0.5))'
              : 'grayscale(1) opacity(0.35)',
          }}
        >
          💡
        </div>

        <div
          className="text-2xl font-bold mb-1"
          style={{ color: on ? '#F59E0B' : '#4B6A9A' }}
        >
          {on ? 'LIGHT ON' : 'LIGHT OFF'}
        </div>

        <div
          className="text-4xl font-bold tabular-nums mt-2"
          style={{ color: '#E8EEFF' }}
        >
          {lightVal}
        </div>
        <div className="text-xs mt-1" style={{ color: '#8BA5D4' }}>
          Sensor reading
        </div>
      </div>

      <div
        className="mt-2 text-xs text-center px-3 py-2 rounded-lg"
        style={{
          background: on ? 'rgba(245,158,11,0.08)' : 'rgba(139,165,212,0.06)',
          color: '#8BA5D4',
        }}
      >
        {lightVal === 0
          ? 'Reading: 0 — Light off'
          : on
          ? `Reading ${lightVal} ≤ 150 — Light on`
          : `Reading ${lightVal} > 150 — Light off`}
      </div>

      <div className="mt-3 text-xs" style={{ color: '#4B6A9A' }}>
        Updated: {formatTime(current?.timestamp)}
      </div>
    </Card>
  )
}

/* ── Density Card ──────────────────────────────────────── */
function DensityCard({ current }) {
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
      <CardLabel icon="📍" title="Density" />

      <div className="flex flex-col items-center py-3">
        <StatusBadge status={status} size="lg" />

        <div className="mt-5 w-full space-y-2">
          <DetailRow label="Presence" value={current?.presence} bool />
          <DetailRow label="Moving Target" value={current?.movingTarget} bool />
          <DetailRow label="Stationary Target" value={current?.stationaryTarget} bool />
          <DetailRow label="Moving Distance" value={current?.movingDistance != null ? `${current.movingDistance} cm` : '--'} />
          <DetailRow label="Stationary Distance" value={current?.stationaryDistance != null ? `${current.stationaryDistance} cm` : '--'} />
        </div>
      </div>

      <div className="mt-3 text-xs" style={{ color: '#4B6A9A' }}>
        Updated: {formatTime(current?.timestamp)}
      </div>
    </Card>
  )
}

function DetailRow({ label, value, bool = false }) {
  return (
    <div
      className="flex justify-between items-center px-3 py-1.5 rounded-lg"
      style={{ background: 'rgba(255,255,255,0.03)' }}
    >
      <span className="text-xs" style={{ color: '#8BA5D4' }}>{label}</span>
      {bool ? (
        <span
          className="text-xs font-semibold"
          style={{ color: value ? '#22C55E' : '#4B6A9A' }}
        >
          {value ? 'Yes' : 'No'}
        </span>
      ) : (
        <span className="text-xs font-semibold" style={{ color: '#E8EEFF' }}>
          {value ?? '--'}
        </span>
      )}
    </div>
  )
}

/* ── Noise Chart ───────────────────────────────────────── */
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  const val = payload[0]?.value
  const isAlert = val > SOUND_THRESHOLD
  return (
    <div
      className="px-3 py-2 rounded-xl text-xs"
      style={{
        background: '#0C1A3A',
        border: `1px solid ${isAlert ? 'rgba(239,68,68,0.4)' : 'rgba(36,97,212,0.3)'}`,
        boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
      }}
    >
      <div style={{ color: '#8BA5D4' }}>{label}</div>
      <div className="font-bold text-sm mt-0.5" style={{ color: isAlert ? '#EF4444' : '#4B80E8' }}>
        {val}
      </div>
    </div>
  )
}

function NoiseChart({ history }) {
  const chartData = history.map((h) => ({
    time: formatTimeShort(h.timestamp),
    sound: h.soundValue,
  }))

  return (
    <Card>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-1 h-5 rounded-full" style={{ background: '#2461D4' }} />
          <span className="text-xs font-semibold uppercase tracking-widest" style={{ color: '#8BA5D4' }}>
            Noise Level History
          </span>
          <span
            className="text-xs px-2 py-0.5 rounded-full"
            style={{ background: 'rgba(36,97,212,0.12)', color: '#8BA5D4' }}
          >
            Last {history.length} readings
          </span>
        </div>
        <div className="flex items-center gap-4 text-xs" style={{ color: '#8BA5D4' }}>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 inline-block" style={{ background: '#4B80E8' }} />
            Sound Level
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-0.5 inline-block border-t-2 border-dashed" style={{ borderColor: '#EF4444' }} />
            Threshold ({SOUND_THRESHOLD})
          </span>
        </div>
      </div>

      {history.length === 0 ? (
        <div
          className="flex items-center justify-center h-40 rounded-xl text-sm"
          style={{ background: 'rgba(255,255,255,0.02)', color: '#4B6A9A' }}
        >
          Waiting for data to accumulate...
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(255,255,255,0.04)"
              vertical={false}
            />
            <XAxis
              dataKey="time"
              tick={{ fill: '#4B6A9A', fontSize: 10 }}
              tickLine={false}
              axisLine={false}
              interval="preserveStartEnd"
            />
            <YAxis
              domain={[0, 500]}
              tick={{ fill: '#4B6A9A', fontSize: 10 }}
              tickLine={false}
              axisLine={false}
              width={36}
            />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine
              y={SOUND_THRESHOLD}
              stroke="#EF4444"
              strokeDasharray="6 4"
              strokeOpacity={0.6}
              label={{ value: '350', fill: '#EF4444', fontSize: 10, position: 'right' }}
            />
            <Line
              type="monotone"
              dataKey="sound"
              stroke="#2461D4"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, fill: '#4B80E8', stroke: '#0C1A3A', strokeWidth: 2 }}
              style={{ filter: 'drop-shadow(0 0 3px rgba(36,97,212,0.5))' }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </Card>
  )
}

/* ── Overview Tab ──────────────────────────────────────── */
export default function OverviewTab({ current, history }) {
  return (
    <div className="page-enter space-y-6">
      <SectionLabel>Co Working Space — Live Sensor Data</SectionLabel>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <NoiseCard current={current} />
        <LightCard current={current} />
        <DensityCard current={current} />
      </div>

      <NoiseChart history={history} />
    </div>
  )
}
