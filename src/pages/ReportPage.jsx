import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import EmergencyForm from '../components/EmergencyForm'
import { getRequests } from '../data/resqflowData'
import { timeAgo } from '../utils/helpers'

const severityStyle = (r) => {
  if (r.alertColor === 'red' || r.urgency === 'critical')
    return { icon: '🔴', badge: 'bg-red-100 text-red-700 border border-red-200', row: 'bg-red-50' }
  if (r.alertColor === 'orange' || r.urgency === 'high')
    return { icon: '🟠', badge: 'bg-orange-100 text-orange-700 border border-orange-200', row: 'bg-orange-50' }
  return { icon: '🟡', badge: 'bg-yellow-100 text-yellow-700 border border-yellow-200', row: 'bg-yellow-50' }
}

const statusStyle = (s) => ({
  pending:     'bg-orange-100 text-orange-700',
  'in-progress':'bg-blue-100 text-blue-700',
  resolved:    'bg-green-100 text-green-700',
}[s] || 'bg-gray-100 text-gray-600')

export default function ReportPage() {
  const navigate  = useNavigate()
  const [tick, setTick] = useState(0)
  const [trackId, setTrackId] = useState('')
  const [tracked, setTracked] = useState(null)
  const [trackErr, setTrackErr] = useState('')

  const requests = getRequests()

  function handleTrack(e) {
    e.preventDefault()
    setTrackErr('')
    const found = requests.find(r => r.id === trackId.trim().toUpperCase())
    if (found) { setTracked(found); setTrackErr('') }
    else setTrackErr(`No request found with ID "${trackId}". Try REQ-001 through REQ-004.`)
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5 text-xs text-amber-800 font-medium">
        ⚠️ <strong>Demo platform</strong> — Submissions trigger simulated AI agents. No real emergency services are contacted.
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Form */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
          <div className="bg-gradient-to-r from-red-600 to-red-700 px-6 py-4">
            <h2 className="font-display font-bold text-white text-lg">🚨 Submit Emergency Request</h2>
            <p className="text-red-100 text-xs mt-0.5">AI agents will automatically generate a response plan</p>
          </div>
          <EmergencyForm
            showScenarios
            onSuccess={() => setTick(n => n+1)}
          />
        </div>

        {/* Right panel: tracker + recent */}
        <div className="lg:col-span-2 space-y-5">
          {/* Track request */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5">
            <div className="font-semibold text-gray-900 font-display text-sm mb-3">🔍 Track Your Request</div>
            <form onSubmit={handleTrack} className="flex gap-2">
              <input
                value={trackId}
                onChange={e => { setTrackId(e.target.value.toUpperCase()); setTrackErr('') }}
                placeholder="e.g. REQ-001"
                className="flex-1 border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-navy-700 uppercase font-mono"
              />
              <button type="submit" className="bg-navy-700 hover:bg-navy-900 text-white font-semibold text-sm px-4 py-2.5 rounded-xl transition-colors">Go</button>
            </form>
            {trackErr && <p className="text-xs text-red-600 mt-2">⚠️ {trackErr}</p>}
            {tracked && (
              <div className="mt-3 p-3 bg-navy-50 border border-navy-100 rounded-xl animate-fade-in">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono font-bold text-navy-900 text-sm">{tracked.id}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${statusStyle(tracked.status)}`}>{tracked.status}</span>
                </div>
                <div className="text-xs text-gray-700 space-y-0.5">
                  <div>📍 {tracked.location}</div>
                  <div>👥 {tracked.peopleAffected} people · ⏱ {timeAgo(tracked.submittedAt)}</div>
                  {tracked.assignedVehicle && <div>🚤 Assigned: {tracked.assignedVehicle}</div>}
                  {tracked.agentPlanId && <div className="text-navy-700 font-semibold">🤖 AI Plan: {tracked.agentPlanId}</div>}
                </div>
                {/* Mini timeline */}
                {tracked.timeline && (
                  <div className="mt-3 space-y-1">
                    {tracked.timeline.map((s, i) => (
                      <div key={i} className={`flex items-center gap-2 text-xs ${s.done ? 'text-green-700' : 'text-gray-400'}`}>
                        <span>{s.done ? '✓' : '○'}</span>
                        <span>{s.stage}</span>
                        {s.time && <span className="text-gray-400 ml-auto">{new Date(s.time).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'})}</span>}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
            <div className="mt-2 text-xs text-gray-400">Try: {requests.slice(0,4).map(r=>r.id).join(', ')}</div>
          </div>

          {/* Recent submissions */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5">
            <div className="font-semibold text-gray-900 font-display text-sm mb-3">Recent Submissions ({requests.length})</div>
            <div className="space-y-2 max-h-72 overflow-y-auto scrollbar-hide">
              {requests.map(r => {
                const sv = severityStyle(r)
                return (
                  <button key={r.id} onClick={() => { setTrackId(r.id); setTracked(r) }}
                    className={`w-full text-left p-2.5 rounded-xl ${sv.row} border border-transparent hover:border-gray-200 transition-all`}>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span>{sv.icon}</span>
                        <span className="font-mono text-xs text-gray-500">{r.id}</span>
                        <span className="font-semibold text-gray-900 text-xs">{r.reportedBy}</span>
                      </div>
                      <span className={`text-xs px-1.5 py-0.5 rounded-full font-semibold ${statusStyle(r.status)}`}>{r.status}</span>
                    </div>
                    <div className="text-xs text-gray-500 mt-0.5 pl-5 truncate">📍 {r.location}</div>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
