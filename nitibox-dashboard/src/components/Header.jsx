import { useState, useEffect } from 'react'

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'niti', label: 'Niti View' },
  { id: 'resident', label: 'Resident View' },
]

function NitiBoxLogo() {
  return (
    <svg width="40" height="40" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="4" y="4" width="92" height="92" rx="18" stroke="#2461D4" strokeWidth="5" fill="rgba(36,97,212,0.08)" />
      <path
        d="M22 72V34l14 20V34m14 38V34l14 20V34"
        stroke="#E8EEFF"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="72" cy="30" r="6" fill="#2461D4" />
      <path
        d="M58 58h24M58 65h24M58 72h16"
        stroke="#2461D4"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

export default function Header({ activeTab, setActiveTab, connected }) {
  const [clock, setClock] = useState('')

  useEffect(() => {
    const tick = () => {
      setClock(
        new Date().toLocaleTimeString('th-TH', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
          timeZone: 'Asia/Bangkok',
        })
      )
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])

  return (
    <header
      className="sticky top-0 z-50"
      style={{
        background: 'linear-gradient(180deg, #0C1A3A 0%, #0F1F47 100%)',
        borderBottom: '1px solid rgba(36,97,212,0.2)',
        boxShadow: '0 4px 24px rgba(0,0,0,0.4)',
      }}
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <NitiBoxLogo />
            <div>
              <div
                className="font-bold text-lg leading-tight tracking-wide"
                style={{ color: '#E8EEFF' }}
              >
                NITIBOX
              </div>
              <div className="text-xs" style={{ color: '#2461D4' }}>
                One Box. Smarter Condo.
              </div>
            </div>
          </div>

          {/* Tab Navigation */}
          <nav className="flex items-center gap-1">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200"
                style={
                  activeTab === tab.id
                    ? {
                        background: 'rgba(36,97,212,0.25)',
                        color: '#E8EEFF',
                        border: '1px solid rgba(36,97,212,0.4)',
                      }
                    : {
                        color: '#8BA5D4',
                        border: '1px solid transparent',
                      }
                }
              >
                {tab.label}
              </button>
            ))}
          </nav>

          {/* Clock + Connection Status */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span
                className="w-2 h-2 rounded-full"
                style={{
                  backgroundColor: connected ? '#22C55E' : '#EF4444',
                  boxShadow: connected
                    ? '0 0 6px rgba(34,197,94,0.8)'
                    : '0 0 6px rgba(239,68,68,0.6)',
                }}
              />
              <span className="text-xs" style={{ color: '#8BA5D4' }}>
                {connected ? 'Live' : 'Connecting...'}
              </span>
            </div>
            <div
              className="text-sm font-mono font-medium tabular-nums"
              style={{ color: '#8BA5D4' }}
            >
              {clock}
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
