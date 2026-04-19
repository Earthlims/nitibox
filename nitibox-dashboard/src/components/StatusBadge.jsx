import { getDensityConfig } from '../utils/sensorHelpers'

export default function StatusBadge({ status, size = 'md' }) {
  const cfg = getDensityConfig(status)

  const sizes = {
    sm: { pill: 'px-3 py-1 text-sm gap-2', dot: 'w-2 h-2' },
    md: { pill: 'px-4 py-2 text-base gap-2', dot: 'w-2.5 h-2.5' },
    lg: { pill: 'px-6 py-3 text-xl gap-3 font-semibold', dot: 'w-3 h-3' },
    xl: { pill: 'px-8 py-4 text-2xl gap-4 font-bold', dot: 'w-4 h-4' },
  }
  const s = sizes[size] || sizes.md

  return (
    <span
      className={`inline-flex items-center rounded-full ${s.pill} font-medium transition-all duration-500`}
      style={{
        backgroundColor: cfg.bgColor,
        color: cfg.color,
        border: `1px solid ${cfg.borderColor}`,
      }}
    >
      <span
        className={`rounded-full ${s.dot} status-dot flex-shrink-0`}
        style={{ backgroundColor: cfg.dotColor }}
      />
      {cfg.label}
    </span>
  )
}
