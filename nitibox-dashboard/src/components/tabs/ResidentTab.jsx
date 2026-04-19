import { getDensityConfig, formatTime } from '../../utils/sensorHelpers'
import StatusBadge from '../StatusBadge'

const MOCK_FITNESS = {
  status: 'Moderately Busy',
  timestamp: Date.now(),
  isMock: true,
}

function RoomCard({ name, data, isMock = false }) {
  const status = data?.status ?? null
  const cfg = getDensityConfig(status)

  return (
    <div
      className={`rounded-2xl overflow-hidden flex flex-col transition-all duration-500 ${cfg.glowClass}`}
      style={{
        background: '#132044',
        border: `1px solid ${cfg.borderColor}`,
        minHeight: '320px',
      }}
    >
      {/* Card top accent bar */}
      <div
        className="h-1 w-full"
        style={{
          background: `linear-gradient(90deg, ${cfg.color}99, ${cfg.color}22)`,
        }}
      />

      <div className="flex-1 flex flex-col p-8">
        {/* Room name + mock badge */}
        <div className="flex items-center justify-between mb-2">
          <div>
            <div className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: '#8BA5D4' }}>
              Common Area
            </div>
            <h2 className="text-xl font-bold" style={{ color: '#E8EEFF' }}>
              {name}
            </h2>
          </div>
          {isMock && (
            <span
              className="text-xs px-2.5 py-1 rounded-full"
              style={{
                background: 'rgba(139,165,212,0.1)',
                color: '#8BA5D4',
                border: '1px solid rgba(139,165,212,0.15)',
              }}
            >
              Demo
            </span>
          )}
        </div>

        {/* Divider */}
        <div className="my-5" style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }} />

        {/* Big status */}
        <div className="flex flex-col items-center flex-1 justify-center gap-5">
          {/* Giant emoji */}
          <div className="text-7xl" style={{ filter: `drop-shadow(0 0 20px ${cfg.color}66)` }}>
            {status === 'Available' ? '🟢' : status === 'Moderately Busy' ? '🔵' : status === 'Very Busy' ? '🔴' : '⚪'}
          </div>

          <StatusBadge status={status} size="xl" />

          <p className="text-center text-sm mt-1" style={{ color: '#8BA5D4', maxWidth: '220px' }}>
            {cfg.desc}
          </p>
        </div>

        {/* Divider */}
        <div className="my-5" style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }} />

        {/* Last update */}
        <div className="flex items-center justify-between">
          <span className="text-xs" style={{ color: '#4B6A9A' }}>Last updated</span>
          <span className="text-xs font-medium tabular-nums" style={{ color: '#8BA5D4' }}>
            {isMock ? 'Demo data' : formatTime(data?.timestamp)}
          </span>
        </div>
      </div>
    </div>
  )
}

export default function ResidentTab({ current }) {
  return (
    <div className="page-enter">
      {/* Hero header */}
      <div
        className="rounded-2xl p-8 mb-8 flex items-center gap-6"
        style={{
          background: 'linear-gradient(135deg, #132044 0%, #0F1F47 100%)',
          border: '1px solid rgba(36,97,212,0.15)',
        }}
      >
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0"
          style={{ background: 'rgba(36,97,212,0.15)', border: '1px solid rgba(36,97,212,0.25)' }}
        >
          🏢
        </div>
        <div>
          <h1 className="text-xl font-bold mb-1" style={{ color: '#E8EEFF' }}>
            Room Availability
          </h1>
          <p className="text-sm" style={{ color: '#8BA5D4' }}>
            Check before you head down — updated in real time
          </p>
        </div>
        <div
          className="ml-auto flex items-center gap-2 text-xs px-3 py-1.5 rounded-full"
          style={{ background: 'rgba(34,197,94,0.1)', color: '#22C55E', border: '1px solid rgba(34,197,94,0.2)' }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-green-400 status-dot" />
          Live
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-4 mb-6 px-1">
        {[
          { color: '#22C55E', label: '🟢 Available — Go now!' },
          { color: '#3B82F6', label: '🔵 Moderately Busy — A few people' },
          { color: '#EF4444', label: '🔴 Very Busy — Full & active' },
        ].map((item) => (
          <div key={item.label} className="flex items-center gap-2 text-xs" style={{ color: '#8BA5D4' }}>
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
            {item.label}
          </div>
        ))}
      </div>

      {/* Room cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <RoomCard name="Co Working Space" data={current} isMock={false} />
        <RoomCard name="Fitness Room" data={MOCK_FITNESS} isMock={true} />
      </div>
    </div>
  )
}
