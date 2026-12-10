import React, { useState } from 'react'
import { getVehicles, getRequests, updateVehicle, updateRequest } from '../data/resqflowData'

const TYPE_ICON = { boat:'🚤', ambulance:'🚑', truck:'🚛', fire:'🚒', helicopter:'🚁' }
const STATUS_STYLE = {
  deployed:    { badge:'bg-red-100 text-red-700 border border-red-200',    dot:'bg-red-500' },
  standby:     { badge:'bg-green-100 text-green-700 border border-green-200', dot:'bg-green-500' },
  maintenance: { badge:'bg-gray-100 text-gray-700 border border-gray-200',  dot:'bg-gray-400' },
}

function FuelBar({ pct }) {
  const color = pct > 60 ? 'bg-green-500' : pct > 30 ? 'bg-orange-400' : 'bg-red-500'
  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className="text-gray-500">Fuel</span>
        <span className={`font-semibold ${pct <= 30 ? 'text-red-600' : pct <= 60 ? 'text-orange-600' : 'text-green-600'}`}>{pct}%</span>
      </div>
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

export default function VehiclesPage() {
  const [tick, setTick]         = useState(0)
  const [selected, setSelected] = useState(null)
  const [filter, setFilter]     = useState('all')
  const [search, setSearch]     = useState('')
  const [assignTo, setAssignTo] = useState('')
  const [msg, setMsg]           = useState('')

  const vehicles = getVehicles()
  const requests = getRequests()
  const pendingReqs = requests.filter(r => r.status === 'pending')

  const filtered = vehicles.filter(v => {
    const matchFilter = filter === 'all' || v.status === filter
    const matchSearch = search === '' ||
      v.name.toLowerCase().includes(search.toLowerCase()) ||
      v.id.toLowerCase().includes(search.toLowerCase()) ||
      v.location.toLowerCase().includes(search.toLowerCase())
    return matchFilter && matchSearch
  })

  const selectedV = selected ? vehicles.find(v => v.id === selected) : null
  const assignedReq = selectedV?.assignedReq ? requests.find(r => r.id === selectedV.assignedReq) : null

  function handleAssign() {
    if (!selected || !assignTo) return
    updateVehicle(selected, { status: 'deployed', assignedReq: assignTo, dest: requests.find(r=>r.id===assignTo)?.location || '—' })
    updateRequest(assignTo, { status: 'in-progress', assignedVehicle: selected })
    setMsg(`✅ ${selected} assigned to ${assignTo}`)
    setAssignTo('')
    setTick(n => n + 1)
    setTimeout(() => setMsg(''), 3000)
  }

  function handleReturn(id) {
    const v = vehicles.find(v => v.id === id)
    if (v?.assignedReq) updateRequest(v.assignedReq, { assignedVehicle: null, status: 'pending' })
    updateVehicle(id, { status: 'standby', assignedReq: null, dest: null })
    setMsg(`✅ ${id} returned to standby`)
    setTick(n => n + 1)
    setTimeout(() => setMsg(''), 3000)
  }

  const deployed   = vehicles.filter(v => v.status === 'deployed').length
  const standby    = vehicles.filter(v => v.status === 'standby').length
  const maintenance= vehicles.filter(v => v.status === 'maintenance').length

  return (
    <div className="space-y-5">
      <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5 text-xs text-amber-800 font-medium">
        ⚠️ <strong>Simulated fleet tracking</strong> — Vehicle positions are demonstration data only. Not GPS-connected.
      </div>

      {msg && <div className="bg-green-50 border border-green-200 text-green-800 font-semibold text-sm px-4 py-3 rounded-xl animate-fade-in">{msg}</div>}

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { icon:'🚗', label:'Total', value: vehicles.length, color:'text-navy-700', bg:'bg-navy-50' },
          { icon:'🔴', label:'Deployed', value: deployed, color:'text-red-700', bg:'bg-red-50' },
          { icon:'🟢', label:'Standby', value: standby, color:'text-green-700', bg:'bg-green-50' },
          { icon:'⚙️', label:'Maintenance', value: maintenance, color:'text-gray-600', bg:'bg-gray-50' },
        ].map(s => (
          <div key={s.label} className={`${s.bg} rounded-2xl p-4 text-center`}>
            <div className="text-2xl mb-1">{s.icon}</div>
            <div className={`text-2xl font-bold font-display ${s.color}`}>{s.value}</div>
            <div className="text-xs font-semibold text-gray-500 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Simulated map */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
        <div className="bg-blue-50 border-b border-blue-100 px-4 py-2.5 flex items-center justify-between">
          <span className="text-xs font-semibold text-blue-700">🗺️ Vehicle Position Map (Simulated)</span>
          <span className="text-xs text-amber-600 font-medium">⚠️ Positions not live</span>
        </div>
        <svg width="100%" viewBox="0 0 700 300" className="w-full">
          <rect width="700" height="300" fill="#eff6ff" />
          {Array.from({length:14}).map((_,i) => <line key={`v${i}`} x1={i*52+10} y1="0" x2={i*52+10} y2="300" stroke="#bfdbfe" strokeWidth="0.5" />)}
          {Array.from({length:7}).map((_,i) =>  <line key={`h${i}`} x1="0" y1={i*48+15} x2="700" y2={i*48+15} stroke="#bfdbfe" strokeWidth="0.5" />)}
          {/* Flooded zones */}
          <ellipse cx="320" cy="120" rx="70" ry="35" fill="#93c5fd" opacity="0.5" />
          <text x="285" y="125" fontSize="10" fill="#1d4ed8" fontWeight="600">Flooded Zone</text>
          <ellipse cx="480" cy="200" rx="45" ry="22" fill="#93c5fd" opacity="0.4" />

          {/* Hub marker */}
          <rect x="80" y="130" width="60" height="22" rx="5" fill="#1e3a8a" opacity="0.8"/>
          <text x="110" y="145" textAnchor="middle" fontSize="9" fill="white" fontWeight="600">Central Hub</text>

          {/* Vehicle markers */}
          {[
            {id:'VH-01', x:310, y:95,  color:'#dc2626'},
            {id:'VH-02', x:200, y:200, color:'#dc2626'},
            {id:'VH-03', x:115, y:160, color:'#1d4ed8'},
            {id:'VH-04', x:330, y:115, color:'#dc2626'},
            {id:'VH-05', x:450, y:155, color:'#dc2626'},
            {id:'VH-06', x:120, y:155, color:'#1d4ed8'},
            {id:'VH-07', x:125, y:148, color:'#1d4ed8'},
            {id:'VH-08', x:160, y:230, color:'#9ca3af'},
            {id:'VH-09', x:130, y:170, color:'#1d4ed8'},
            {id:'VH-10', x:170, y:175, color:'#1d4ed8'},
          ].map(v => {
            const vData = vehicles.find(x => x.id === v.id)
            const icon = TYPE_ICON[vData?.type] || '🚗'
            const isSelected = selected === v.id
            return (
              <g key={v.id} onClick={() => setSelected(isSelected ? null : v.id)} style={{cursor:'pointer'}}>
                {isSelected && <circle cx={v.x} cy={v.y} r="20" fill={v.color} opacity="0.2"/>}
                <circle cx={v.x} cy={v.y} r="13" fill={isSelected ? v.color : '#fff'} stroke={v.color} strokeWidth="2.5"/>
                <text x={v.x} y={v.y+4} textAnchor="middle" fontSize="11">{icon}</text>
                <text x={v.x} y={v.y+22} textAnchor="middle" fontSize="7" fill="#374151" fontWeight="600">{v.id}</text>
              </g>
            )
          })}

          {/* Legend */}
          <rect x="8" y="260" width="220" height="32" rx="6" fill="white" opacity="0.9"/>
          <circle cx="20" cy="272" r="4" fill="#dc2626"/>
          <text x="28" y="275" fontSize="8" fill="#374151">Deployed</text>
          <circle cx="75" cy="272" r="4" fill="#1d4ed8"/>
          <text x="83" y="275" fontSize="8" fill="#374151">Standby</text>
          <circle cx="128" cy="272" r="4" fill="#9ca3af"/>
          <text x="136" y="275" fontSize="8" fill="#374151">Maintenance</text>
          <rect x="12" y="280" width="8" height="6" rx="1" fill="#93c5fd" opacity="0.7"/>
          <text x="24" y="286" fontSize="8" fill="#374151">Flooded area (simulated)</text>
        </svg>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Vehicle list */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-gray-100 shadow-card p-5">
          <div className="font-display font-bold text-gray-900 text-sm mb-3">Fleet ({filtered.length})</div>
          <div className="flex gap-2 mb-3 flex-wrap">
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search…"
              className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-navy-700 flex-1 min-w-32" />
            {['all','deployed','standby','maintenance'].map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold capitalize transition-colors
                  ${filter === f ? 'bg-navy-700 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                {f}
              </button>
            ))}
          </div>
          <div className="space-y-2.5 max-h-96 overflow-y-auto scrollbar-hide">
            {filtered.map(v => {
              const ss = STATUS_STYLE[v.status] || STATUS_STYLE.maintenance
              const isSelected = selected === v.id
              return (
                <div key={v.id} onClick={() => setSelected(isSelected ? null : v.id)}
                  className={`p-3.5 rounded-2xl border cursor-pointer transition-all
                    ${isSelected ? 'border-navy-700 bg-navy-50 shadow-sm' : 'border-gray-100 hover:border-navy-200 hover:shadow-card'}`}>
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{TYPE_ICON[v.type]||'🚗'}</span>
                      <div>
                        <div className="font-semibold text-gray-900 text-sm">{v.name}</div>
                        <div className="text-xs text-gray-400 font-mono">{v.id}</div>
                      </div>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${ss.badge}`}>{v.status}</span>
                  </div>
                  <FuelBar pct={v.fuel} />
                  <div className="mt-2 text-xs text-gray-500 space-y-0.5">
                    <div>📍 {v.location}</div>
                    <div>👥 Crew: {v.crew} · Cap: {v.capacity}</div>
                    {v.assignedReq && <div className="text-red-600 font-medium">🚨 {v.assignedReq}</div>}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Detail panel */}
        <div className="lg:col-span-2 space-y-4">
          {selectedV ? (
            <>
              <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5">
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-4xl">{TYPE_ICON[selectedV.type]||'🚗'}</span>
                  <div>
                    <div className="font-display font-bold text-gray-900 text-base">{selectedV.name}</div>
                    <div className="font-mono text-xs text-gray-500">{selectedV.id}</div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${STATUS_STYLE[selectedV.status]?.badge}`}>{selectedV.status}</span>
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <FuelBar pct={selectedV.fuel} />
                  {[
                    ['Type', selectedV.type],
                    ['Crew', `${selectedV.crew} personnel`],
                    ['Capacity', `${selectedV.capacity} people`],
                    ['Location', selectedV.location],
                    ['Destination', selectedV.dest || '—'],
                    ['Contact', selectedV.contact],
                  ].map(([l,v]) => (
                    <div key={l} className="flex gap-2 text-xs">
                      <span className="text-gray-500 w-20 flex-shrink-0 font-medium">{l}</span>
                      <span className="text-gray-800">{v}</span>
                    </div>
                  ))}
                </div>

                {assignedReq && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-xl mb-3">
                    <div className="font-semibold text-red-800 text-xs mb-1">Assigned to: {assignedReq.id}</div>
                    <div className="text-xs text-red-700">📍 {assignedReq.location}</div>
                    <div className="text-xs text-red-600">👥 {assignedReq.peopleAffected} people · {assignedReq.urgency}</div>
                  </div>
                )}

                {selectedV.status === 'standby' && pendingReqs.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-gray-700">Assign to pending request:</div>
                    <select value={assignTo} onChange={e => setAssignTo(e.target.value)}
                      className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-navy-700 bg-white">
                      <option value="">Select request…</option>
                      {pendingReqs.map(r => (
                        <option key={r.id} value={r.id}>{r.id} — {r.location} ({r.peopleAffected} people)</option>
                      ))}
                    </select>
                    <button onClick={handleAssign} disabled={!assignTo}
                      className="w-full bg-navy-700 hover:bg-navy-900 text-white font-semibold text-sm py-2.5 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                      🚤 Assign Vehicle
                    </button>
                  </div>
                )}

                {selectedV.status === 'deployed' && (
                  <button onClick={() => handleReturn(selectedV.id)}
                    className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold text-sm py-2.5 rounded-xl transition-colors">
                    ✅ Return to Standby
                  </button>
                )}
              </div>
            </>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-8 text-center text-gray-400">
              <div className="text-4xl mb-3">🚤</div>
              <div className="font-semibold">Select a vehicle</div>
              <div className="text-xs mt-1">Click any vehicle to see details and assign</div>
            </div>
          )}

          {/* Pending requests needing vehicle */}
          {pendingReqs.length > 0 && (
            <div className="bg-orange-50 border border-orange-200 rounded-2xl p-4">
              <div className="font-semibold text-orange-800 text-sm mb-2">⏳ {pendingReqs.length} Unassigned Request{pendingReqs.length>1?'s':''}</div>
              {pendingReqs.map(r => (
                <div key={r.id} className="text-xs text-orange-700 py-1 border-b border-orange-100 last:border-0">
                  <span className="font-mono">{r.id}</span> · {r.location} · {r.peopleAffected} people
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
