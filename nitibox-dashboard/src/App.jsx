import { useState } from 'react'
import { useSensorData } from './hooks/useSensorData'
import Header from './components/Header'
import OverviewTab from './components/tabs/OverviewTab'
import NitiTab from './components/tabs/NitiTab'
import ResidentTab from './components/tabs/ResidentTab'

export default function App() {
  const [activeTab, setActiveTab] = useState('overview')
  const { current, history, connected, error } = useSensorData()

  return (
    <div className="min-h-screen" style={{ background: '#0C1A3A' }}>
      <Header activeTab={activeTab} setActiveTab={setActiveTab} connected={connected} />

      {error && (
        <div
          className="max-w-7xl mx-auto px-6 py-3 mt-4 rounded-xl text-sm"
          style={{
            background: 'rgba(239,68,68,0.1)',
            border: '1px solid rgba(239,68,68,0.25)',
            color: '#EF4444',
          }}
        >
          ⚠️ Firebase connection error: {error}. Check your config in{' '}
          <code className="text-xs px-1 py-0.5 rounded" style={{ background: 'rgba(239,68,68,0.15)' }}>
            src/firebase.js
          </code>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-6 py-8">
        {activeTab === 'overview' && <OverviewTab current={current} history={history} />}
        {activeTab === 'niti' && <NitiTab current={current} history={history} />}
        {activeTab === 'resident' && <ResidentTab current={current} />}
      </main>
    </div>
  )
}
