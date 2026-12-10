import React, { useState } from 'react'
import { getRoutes, getRequests } from '../data/resqflowData'

const STATUS_STYLES = {
  clear:   { badge:'bg-green-100 text-green-700 border border-green-200', dot:'bg-green-500', label:'Clear' },
  partial: { badge:'bg-orange-100 text-orange-700 border border-orange-200', dot:'bg-orange-500', label:'Partial' },
  flooded: { badge:'bg-red-100 text-red-700 border border-red-200', dot:'bg-red-500', label:'Flooded' },
  unknown: { badge:'bg-gray-100 text-gray-600 border border-gray-200', dot:'bg-gray-400', label:'Unknown' },
}

function RouteSegment({ segment }) {
  const ss = STATUS_STYLES[segment.status] || STATUS_STYLES.unknown
  return (
    <div className={`flex items-start gap-3 p-3 rounded-xl border ${
      segment.status === 'flooded' ? 'bg-red-50 border-red-200' :
      segment.status === 'clear' ? 'bg-green-50 border-green-200' :
      'bg-orange-50 border-orange-200'
    }`}>
      <div className={`w-2.5 h-2.5 rounded-full mt-1 flex-shrink-0 ${ss.dot}`} />
      <div className="flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-semibold text-gray-900 text-xs">{segment.road}</span>
          <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${ss.badge}`}>{ss.label}</span>
        </div>
        <div className="text-xs text-gray-600 mt-0.5">{segment.note}</div>
      </div>
    </div>
  )
}

export default function RoutesPage() {
  const [selected, setSelected] = useState('RT-01')
  const [origin, setOrigin]     = useState('Central Relief Hub')
  const [dest, setDest]         = useState('')
  const [customRoute, setCustomRoute] = useState(null)

  const routes   = getRoutes()
  const requests = getRequests()
  const route    = routes.find(r => r.id === selected) || routes[0]

  const blockedCount  = route.segments.filter(s => s.status === 'flooded').length
  const clearCount    = route.segments.filter(s => s.status === 'clear').length

  function planCustomRoute() {
    if (!dest.trim()) return
    const matched = routes.find(r =>
      r.destination.toLowerCase().includes(dest.toLowerCase()) ||
      dest.toLowerCase().includes(r.destination.split(',')[0].toLowerCase())
    )
    setCustomRoute(matched || {
      id: 'RT-CUSTOM',
      name: `${origin} → ${dest}`,
      origin, destination: dest,
      distance: 'Unknown — verify on-ground',
      estimatedTime: 'Unknown',
      status: 'unknown',
      segments: [
        { road: 'Primary Route', status:'unknown', note:'Ground verification required. Do not dispatch without confirming conditions.' },
        { road: 'Alternate Route', status:'unknown', note:'Contact local authorities for road status update.' },
      ],
      recommended: false,
    })
  }

  return (
    <div className="space-y-5">
      <div className="bg-orange-50 border border-orange-200 rounded-xl px-4 py-2.5 text-xs text-orange-800 font-medium">
        ⚠️ <strong>Route data is not live</strong> — Road conditions shown are based on latest field reports, not real-time data.
        Always verify before dispatching. Never treat these routes as confirmed safe.
      </div>

      <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-xs text-red-800">
        <strong>Safety Notice:</strong> ResQFlow does not confirm that any route is safe. All route information is advisory.
        Dispatch only after field team verification. Flooded segments must be physically assessed before vehicles are sent.
      </div>

      {/* Route list */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        <div className="lg:col-span-2 space-y-3">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5">
            <div className="font-display font-bold text-gray-900 text-sm mb-3">🗺️ Available Routes</div>
            <div className="space-y-2">
              {routes.map(r => {
                const ss = STATUS_STYLES[r.status] || STATUS_STYLES.unknown
                const isSelected = selected === r.id
                return (
                  <button key={r.id} onClick={() => setSelected(r.id)}
                    className={`w-full text-left p-3 rounded-xl border-2 transition-all
                      ${isSelected ? 'border-navy-700 bg-navy-50' : 'border-gray-100 hover:border-navy-200'}`}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-semibold text-gray-900 text-xs">{r.name}</div>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-semibold flex-shrink-0 ${ss.badge}`}>{ss.label}</span>
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {r.distance} · ETA {r.estimatedTime}
                    </div>
                    {r.segments.some(s => s.status === 'flooded') && (
                      <div className="text-xs text-red-600 font-medium mt-1">⚠️ {r.segments.filter(s=>s.status==='flooded').length} blocked segment(s)</div>
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Custom route planner */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5">
            <div className="font-display font-bold text-gray-900 text-sm mb-3">🔍 Custom Route Lookup</div>
            <div className="space-y-2">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Origin</label>
                <input value={origin} onChange={e => setOrigin(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-navy-700" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Destination</label>
                <input value={dest} onChange={e => setDest(e.target.value)}
                  placeholder="Enter destination location…"
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-navy-700" />
              </div>
              <button onClick={planCustomRoute}
                className="w-full bg-navy-700 hover:bg-navy-900 text-white font-semibold text-sm py-2.5 rounded-xl transition-colors">
                🗺️ Find Route
              </button>
            </div>
          </div>

          {/* Quick assign from requests */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5">
            <div className="font-display font-bold text-gray-900 text-sm mb-3">⚡ Quick Route for Requests</div>
            <div className="space-y-1.5 max-h-40 overflow-y-auto scrollbar-hide">
              {requests.filter(r => r.status !== 'resolved').map(r => (
                <button key={r.id} onClick={() => { setDest(r.location); setCustomRoute(null) }}
                  className="w-full text-left text-xs p-2 rounded-lg hover:bg-navy-50 transition-colors">
                  <span className="font-mono text-gray-500">{r.id}</span>
                  <span className="ml-2 text-gray-700 truncate">{r.location}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Route detail */}
        <div className="lg:col-span-3 space-y-4">
          {/* Show custom route if planned, else selected */}
          {[customRoute || route].map(r => r && (
            <div key={r.id}>
              <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5">
                <div className="flex items-start justify-between mb-4 flex-wrap gap-2">
                  <div>
                    <h2 className="font-display font-bold text-gray-900 text-base">{r.name}</h2>
                    <div className="text-xs text-gray-500 mt-0.5">
                      <span className="font-mono">{r.id}</span>
                    </div>
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-semibold border ${(STATUS_STYLES[r.status] || STATUS_STYLES.unknown).badge}`}>
                      {(STATUS_STYLES[r.status] || STATUS_STYLES.unknown).label}
                    </span>
                    {r.recommended && <span className="text-xs px-2 py-0.5 rounded-full font-semibold bg-green-100 text-green-700 border border-green-200">✓ Recommended</span>}
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
                  {[
                    { label:'Origin',     val: r.origin },
                    { label:'Destination',val: r.destination },
                    { label:'Distance',   val: r.distance },
                    { label:'ETA',        val: r.estimatedTime },
                  ].map(d => (
                    <div key={d.label} className="bg-gray-50 rounded-xl p-3">
                      <div className="text-xs text-gray-400 font-medium">{d.label}</div>
                      <div className="text-sm font-semibold text-gray-900 mt-0.5">{d.val}</div>
                    </div>
                  ))}
                </div>

                {/* SVG route diagram */}
                <div className="bg-gradient-to-br from-slate-800 to-navy-900 rounded-2xl p-4 mb-4">
                  <div className="text-xs text-blue-200 font-semibold mb-2 flex items-center justify-between">
                    <span>Route Diagram (Schematic)</span>
                    <span className="text-amber-300">⚠️ Not GPS</span>
                  </div>
                  <svg width="100%" viewBox="0 0 500 120" className="w-full">
                    {/* Background */}
                    <rect width="500" height="120" fill="transparent"/>
                    {/* Road path */}
                    <path d="M 60 60 Q 160 20 250 60 Q 340 100 440 60" stroke="#93c5fd" strokeWidth="4" strokeDasharray="8 4" fill="none" opacity="0.5"/>
                    {/* Segments */}
                    {r.segments.map((seg, i) => {
                      const x = 60 + i * 170
                      const y = i % 2 === 0 ? 60 : (i === 1 ? 20 : 100)
                      const color = seg.status === 'flooded' ? '#dc2626' : seg.status === 'clear' ? '#16a34a' : '#f97316'
                      return (
                        <g key={i}>
                          <circle cx={x} cy={y} r="14" fill={color} opacity="0.9"/>
                          <text x={x} y={y+4} textAnchor="middle" fontSize="10" fill="white" fontWeight="bold">{i+1}</text>
                          <foreignObject x={x-50} y={y+18} width="100" height="30">
                            <div style={{fontSize:'8px',color:'#cbd5e1',textAlign:'center',lineHeight:'1.2'}}>{seg.road.slice(0,20)}</div>
                          </foreignObject>
                        </g>
                      )
                    })}
                    {/* Origin / Destination labels */}
                    <text x="60" y="88" textAnchor="middle" fontSize="8" fill="#94a3b8">ORIGIN</text>
                    <text x="440" y="80" textAnchor="middle" fontSize="8" fill="#94a3b8">DEST</text>
                    <circle cx="60" cy="60" r="8" fill="#16a34a"/>
                    <text x="60" y="64" textAnchor="middle" fontSize="10">🏢</text>
                    <circle cx="440" cy="60" r="8" fill="#f97316"/>
                    <text x="440" y="64" textAnchor="middle" fontSize="10">📍</text>
                  </svg>
                  <div className="flex gap-3 mt-1 text-xs">
                    <span className="flex items-center gap-1 text-green-400"><span className="w-2 h-2 bg-green-500 rounded-full inline-block"/>Clear</span>
                    <span className="flex items-center gap-1 text-orange-400"><span className="w-2 h-2 bg-orange-500 rounded-full inline-block"/>Partial</span>
                    <span className="flex items-center gap-1 text-red-400"><span className="w-2 h-2 bg-red-500 rounded-full inline-block"/>Flooded</span>
                  </div>
                </div>

                {/* Segments */}
                <div className="space-y-2 mb-4">
                  <div className="text-xs font-bold text-gray-500 uppercase tracking-wide">Road Segments</div>
                  {r.segments.map((seg, i) => <RouteSegment key={i} segment={seg} />)}
                </div>

                {/* Summary */}
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="bg-green-50 border border-green-200 rounded-xl p-3 text-center">
                    <div className="font-bold text-green-700 text-base">{clearCount}</div>
                    <div className="text-green-600">Clear segments</div>
                  </div>
                  <div className={`${blockedCount > 0 ? 'bg-red-50 border-red-200 text-red-600' : 'bg-gray-50 border-gray-200 text-gray-500'} border rounded-xl p-3 text-center`}>
                    <div className="font-bold text-base">{blockedCount}</div>
                    <div>Blocked segments</div>
                  </div>
                </div>

                {r.status === 'unknown' && (
                  <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800">
                    <strong>⚠️ Unverified Route</strong> — This route is not in the database. Ground team must verify all road conditions before dispatch. Contact local emergency management for road status.
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
