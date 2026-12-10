// ============================================================
// ResQTrack — Emergency Request Tracking System
// ⚠️  HACKATHON PROTOTYPE
//     Vehicle positions, ETAs and stage transitions are
//     SIMULATED. No live GPS or dispatch system is connected.
// ============================================================

import React, { useState, useEffect, useCallback } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import {
  getRequests, getVehicles, getPlans, getRoutes,
  buildTimeline, buildSupplyTimeline, advanceRequestStage,
  getNotifications, markNotificationRead, markAllNotificationsRead,
  pushNotification, TRACKING_STAGES, SUPPLY_STAGES,
  updateRequest,
} from '../data/resqflowData'
import { timeAgo } from '../utils/helpers'

// ── Helpers ──────────────────────────────────────────────────
function fmtTime(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
}
function fmtDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit',
  })
}

const ALERT_STYLES = {
  red:    { border: 'border-red-300',    bg: 'bg-red-50',    badge: 'bg-red-100 text-red-700 border-red-200',    dot: 'bg-red-500',    icon: '🔴', text: 'text-red-700'    },
  orange: { border: 'border-orange-300', bg: 'bg-orange-50', badge: 'bg-orange-100 text-orange-700 border-orange-200', dot: 'bg-orange-500', icon: '🟠', text: 'text-orange-700' },
  yellow: { border: 'border-yellow-300', bg: 'bg-yellow-50', badge: 'bg-yellow-100 text-yellow-700 border-yellow-200', dot: 'bg-yellow-400', icon: '🟡', text: 'text-yellow-700' },
}
const alertStyle = r =>
  ALERT_STYLES[r.alertColor] || ALERT_STYLES.yellow

const STATUS_BADGE = {
  pending:      'bg-orange-100 text-orange-700',
  'in-progress':'bg-blue-100   text-blue-700',
  resolved:     'bg-green-100  text-green-700',
}

// ── Shared tiny components ───────────────────────────────────
function SimBadge({ label = 'DEMO DATA' }) {
  return (
    <span className="inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 border border-amber-300">
      ⚠️ {label}
    </span>
  )
}

function SectionHead({ icon, title, right }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <span className="text-lg">{icon}</span>
      <span className="font-bold font-display text-navy-900 text-sm">{title}</span>
      {right && <div className="ml-auto">{right}</div>}
    </div>
  )
}

// ════════════════════════════════════════════════════════════
// SECTION A — Request List Card
// ════════════════════════════════════════════════════════════
function RequestCard({ req, selected, onClick }) {
  const as = alertStyle(req)
  const tl = buildTimeline(req)
  const current = tl.find(s => s.current)
  return (
    <button
      onClick={() => onClick(req)}
      className={`w-full text-left p-4 rounded-2xl border-2 transition-all duration-150
        ${selected
          ? `${as.border} ${as.bg} shadow-md`
          : 'border-gray-100 bg-white hover:border-gray-300 hover:shadow-sm'}`}
    >
      <div className="flex items-start gap-3">
        <span className="text-2xl flex-shrink-0 mt-0.5">{as.icon}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-xs text-gray-500 font-bold">{req.id}</span>
            {req.sosFlag && (
              <span className="text-xs bg-red-600 text-white font-bold px-1.5 py-0.5 rounded-full">🆘 SOS</span>
            )}
            <span className={`text-xs px-2 py-0.5 rounded-full font-semibold border ${as.badge}`}>
              {req.alertColor?.toUpperCase()} · {req.urgency}
            </span>
            <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ml-auto ${STATUS_BADGE[req.status] || 'bg-gray-100 text-gray-600'}`}>
              {req.status}
            </span>
          </div>
          <div className="font-semibold text-gray-900 text-sm mt-1">{req.reportedBy}</div>
          <div className="text-xs text-gray-500 mt-0.5 truncate">📍 {req.location}</div>
          <div className="text-xs text-gray-400 mt-1 flex items-center gap-3">
            <span>👥 {req.peopleAffected} people</span>
            <span>⏱ {timeAgo(req.submittedAt)}</span>
            {current && (
              <span className="ml-auto text-xs text-blush-600 font-semibold flex items-center gap-1">
                {current.icon} {current.label}
              </span>
            )}
          </div>
        </div>
      </div>
    </button>
  )
}

// ════════════════════════════════════════════════════════════
// SECTION B — Stage Timeline
// ════════════════════════════════════════════════════════════
function StageTimeline({ timeline }) {
  return (
    <div className="relative">
      {/* Vertical spine */}
      <div className="absolute left-5 top-5 bottom-5 w-0.5 bg-gray-100 rounded-full" />
      <div className="space-y-1">
        {timeline.map((stage, i) => (
          <div key={stage.id} className="relative flex items-start gap-4 pl-2">
            {/* Node */}
            <div className={`relative z-10 w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 border-2 transition-all
              ${stage.done    ? 'bg-green-500 border-green-500 text-white'
              : stage.current ? 'bg-blush-500 border-blush-500 text-white shadow-lg shadow-blush-200'
              : 'bg-white border-gray-200 text-gray-400'}`}>
              {stage.done
                ? <svg viewBox="0 0 10 8" fill="none" className="w-3 h-2.5"><path d="M1 4l3 3 5-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                : stage.current
                  ? <span className="text-sm animate-pulse">{stage.icon}</span>
                  : <span className="text-xs text-gray-400">{i + 1}</span>
              }
            </div>

            {/* Content */}
            <div className={`flex-1 pb-4 ${i === timeline.length - 1 ? 'pb-0' : ''}`}>
              <div className={`flex items-center justify-between gap-2 flex-wrap`}>
                <span className={`text-sm font-semibold
                  ${stage.done ? 'text-green-700' : stage.current ? 'text-blush-700' : 'text-gray-400'}`}>
                  {stage.icon} {stage.label}
                </span>
                {stage.time && (
                  <span className="text-xs text-gray-400 font-mono">{fmtTime(stage.time)}</span>
                )}
                {stage.current && (
                  <span className="text-xs bg-blush-100 text-blush-700 font-bold px-2 py-0.5 rounded-full border border-blush-200 animate-pulse">
                    Current
                  </span>
                )}
              </div>
              <div className={`text-xs mt-0.5 leading-relaxed
                ${stage.done ? 'text-green-600' : stage.current ? 'text-blush-600' : 'text-gray-400'}`}>
                {stage.desc}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ════════════════════════════════════════════════════════════
// SECTION C — Vehicle Tracking Panel
// ════════════════════════════════════════════════════════════
function VehiclePanel({ req, vehicles }) {
  const vehicle = vehicles.find(v => v.id === req.assignedVehicle)

  if (!vehicle) {
    return (
      <div className="bg-gray-50 border border-gray-200 rounded-2xl p-5 text-center">
        <div className="text-3xl mb-2">🚤</div>
        <div className="text-sm font-semibold text-gray-500">No vehicle assigned yet</div>
        <div className="text-xs text-gray-400 mt-1">A vehicle will appear here once dispatched by the coordinator.</div>
      </div>
    )
  }

  const typeIcon = { boat:'🚤', ambulance:'🚑', truck:'🚛', helicopter:'🚁', fire:'🚒' }[vehicle.type] || '🚗'
  const statusColor = vehicle.status === 'deployed' ? 'text-green-700 bg-green-50 border-green-200' : 'text-gray-600 bg-gray-50 border-gray-200'

  return (
    <div className="space-y-4">
      {/* Vehicle card */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-12 h-12 bg-blush-50 rounded-2xl flex items-center justify-center text-2xl border border-blush-100">
            {typeIcon}
          </div>
          <div className="flex-1">
            <div className="font-bold text-gray-900 text-sm">{vehicle.name}</div>
            <div className="text-xs text-gray-500 capitalize">{vehicle.type} · Crew: {vehicle.crew}</div>
          </div>
          <span className={`text-xs px-2.5 py-1 rounded-full font-bold border ${statusColor}`}>
            {vehicle.status}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2 text-xs">
          {[
            ['📍 Last Known', vehicle.location || '—'],
            ['🎯 Destination',  vehicle.dest || req.location],
            ['⛽ Fuel',         `${vehicle.fuel}%`],
            ['📞 Contact',      vehicle.contact || '—'],
            ['👥 Capacity',     `${vehicle.capacity} persons`],
            ['🔗 Assigned Req', vehicle.assignedReq || req.id],
          ].map(([k, v]) => (
            <div key={k} className="bg-gray-50 rounded-xl px-3 py-2 border border-gray-100">
              <div className="text-gray-400 mb-0.5">{k}</div>
              <div className="font-semibold text-gray-800 truncate">{v}</div>
            </div>
          ))}
        </div>
      </div>

      {/* SVG map — demo */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="text-xs font-semibold text-gray-700">📍 Route Map</div>
          <SimBadge label="DEMO MAP — no live GPS" />
        </div>
        <VehicleSVGMap vehicle={vehicle} req={req} />
        <div className="mt-2 text-xs text-amber-700 bg-amber-50 rounded-xl px-3 py-2 border border-amber-200">
          ⚠️ Map shows a simulated representation only. Real vehicle tracking requires GPS hardware integration.
        </div>
      </div>
    </div>
  )
}

// SVG demo map (no external library)
function VehicleSVGMap({ vehicle, req }) {
  const [tick, setTick] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setTick(n => n + 1), 1800)
    return () => clearInterval(t)
  }, [])

  // Static demo points — base, vehicle, destination
  const pts = {
    base: { x: 60,  y: 60,  label: 'Central Hub' },
    veh:  { x: 180 + (tick % 6) * 8, y: 110 + (tick % 4) * 6, label: vehicle.name },
    dest: { x: 320, y: 170, label: req.location?.split(',')[0] || 'Destination' },
  }

  return (
    <svg viewBox="0 0 400 240" className="w-full rounded-xl bg-slate-50 border border-slate-100" style={{ height: 180 }}>
      {/* Grid */}
      {[0,80,160,240,320].map(x => (
        <line key={x} x1={x} y1={0} x2={x} y2={240} stroke="#e2e8f0" strokeWidth="1" />
      ))}
      {[0,80,160].map(y => (
        <line key={y} x1={0} y1={y} x2={400} y2={y} stroke="#e2e8f0" strokeWidth="1" />
      ))}

      {/* Route line */}
      <line x1={pts.base.x} y1={pts.base.y} x2={pts.veh.x} y2={pts.veh.y} stroke="#86efac" strokeWidth="3" strokeDasharray="6,3" />
      <line x1={pts.veh.x}  y1={pts.veh.y}  x2={pts.dest.x} y2={pts.dest.y} stroke="#fca5a5" strokeWidth="2" strokeDasharray="4,4" strokeOpacity="0.6" />

      {/* Base marker */}
      <circle cx={pts.base.x} cy={pts.base.y} r={12} fill="#dbeafe" stroke="#3b82f6" strokeWidth="2" />
      <text x={pts.base.x} y={pts.base.y + 1} textAnchor="middle" dominantBaseline="middle" fontSize="10">🏢</text>
      <text x={pts.base.x} y={pts.base.y + 20} textAnchor="middle" fontSize="7" fill="#374151" fontWeight="600">{pts.base.label}</text>

      {/* Vehicle marker — animated */}
      <circle cx={pts.veh.x} cy={pts.veh.y} r={16} fill="#fce7eb" stroke="#e07a95" strokeWidth="2">
        <animate attributeName="r" values="16;20;16" dur="1.8s" repeatCount="indefinite" />
        <animate attributeName="opacity" values="1;0.7;1" dur="1.8s" repeatCount="indefinite" />
      </circle>
      <text x={pts.veh.x} y={pts.veh.y + 1} textAnchor="middle" dominantBaseline="middle" fontSize="12">
        {{ boat:'🚤', ambulance:'🚑', truck:'🚛', helicopter:'🚁', fire:'🚒' }[vehicle.type] || '🚗'}
      </text>
      <text x={pts.veh.x} y={pts.veh.y + 24} textAnchor="middle" fontSize="7" fill="#be185d" fontWeight="700">MOVING ⚠️DEMO</text>

      {/* Destination marker */}
      <circle cx={pts.dest.x} cy={pts.dest.y} r={12} fill="#fef3c7" stroke="#f59e0b" strokeWidth="2" />
      <text x={pts.dest.x} y={pts.dest.y + 1} textAnchor="middle" dominantBaseline="middle" fontSize="10">📍</text>
      <text x={pts.dest.x} y={pts.dest.y + 20} textAnchor="middle" fontSize="7" fill="#374151" fontWeight="600">{pts.dest.label}</text>

      {/* ETA box */}
      <rect x={290} y={8} width={100} height={28} rx={6} fill="white" stroke="#e2e8f0" strokeWidth="1" />
      <text x={340} y={24} textAnchor="middle" fontSize="9" fill="#6b7280" fontWeight="600">ETA: ~{12 - (tick % 5)} min ⚠️ DEMO</text>
    </svg>
  )
}

// ════════════════════════════════════════════════════════════
// SECTION D — Supply Tracking Panel
// ════════════════════════════════════════════════════════════
function SupplyPanel({ req }) {
  const timeline = buildSupplyTimeline(req)
  const categories = [...new Set((req.needs || []).map(n => n))]

  return (
    <div className="space-y-4">
      {/* Stage pipeline */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-4">
        <SectionHead icon="📦" title="Supply Pipeline" />
        <div className="flex flex-col sm:flex-row gap-2">
          {timeline.map((stage, i) => (
            <React.Fragment key={stage.id}>
              <div className={`flex-1 flex flex-col items-center gap-1 p-3 rounded-xl border-2 transition-all text-center
                ${stage.done    ? 'bg-green-50 border-green-300'
                : stage.current ? 'bg-blush-50 border-blush-400 shadow-sm'
                : 'bg-gray-50 border-gray-200'}`}>
                <span className="text-xl">{stage.icon}</span>
                <span className={`text-xs font-semibold leading-tight
                  ${stage.done ? 'text-green-700' : stage.current ? 'text-blush-700' : 'text-gray-400'}`}>
                  {stage.label}
                </span>
                {stage.time && (
                  <span className="text-xs text-gray-400 font-mono">{fmtTime(stage.time)}</span>
                )}
                {stage.current && (
                  <span className="text-xs bg-blush-500 text-white font-bold px-1.5 py-0.5 rounded-full mt-0.5 animate-pulse">
                    Active
                  </span>
                )}
              </div>
              {i < timeline.length - 1 && (
                <div className="hidden sm:flex items-center text-gray-300 text-lg">›</div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Requested items */}
      {categories.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-4">
          <SectionHead icon="🛒" title="Requested Resources" />
          <div className="flex flex-wrap gap-2">
            {categories.map(cat => {
              const icons = { rescue:'🛟', medical:'💊', food:'🍱', water:'💧', shelter:'🏠', transport:'🚌', clothing:'👕', medicine:'🏥', power:'🔋', comms:'📡' }
              const done = timeline[timeline.length - 1]?.done
              return (
                <div key={cat} className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold
                  ${done ? 'bg-green-50 border-green-300 text-green-700' : 'bg-blush-50 border-blush-200 text-blush-700'}`}>
                  <span>{icons[cat] || '📦'}</span>
                  <span className="capitalize">{cat}</span>
                  {done && <span>✅</span>}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Hazards / access from report */}
      {(req.hazards?.length > 0 || req.accessIssues?.length > 0) && (
        <div className="bg-orange-50 border border-orange-200 rounded-2xl p-4">
          <SectionHead icon="⚠️" title="Reported Conditions" />
          <div className="flex flex-wrap gap-2">
            {(req.hazards || []).map(h => (
              <span key={h} className="text-xs bg-red-50 text-red-700 border border-red-200 rounded-full px-2.5 py-0.5 font-medium">
                ⚠️ {h.replace(/_/g, ' ')}
              </span>
            ))}
            {(req.accessIssues || []).map(a => (
              <span key={a} className="text-xs bg-orange-100 text-orange-700 border border-orange-200 rounded-full px-2.5 py-0.5 font-medium">
                🚧 {a.replace(/_/g, ' ')}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ════════════════════════════════════════════════════════════
// SECTION E — Notifications panel
// ════════════════════════════════════════════════════════════
function NotificationsPanel({ notifs, onRead, onReadAll }) {
  const unread = notifs.filter(n => !n.readAt)
  const TYPE_STYLE = {
    success: 'bg-green-50 border-green-200 text-green-700',
    warning: 'bg-orange-50 border-orange-200 text-orange-700',
    error:   'bg-red-50 border-red-200 text-red-700',
    info:    'bg-blue-50 border-blue-200 text-blue-700',
  }
  const TYPE_ICON = { success:'✅', warning:'⚠️', error:'🚨', info:'ℹ️' }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5">
      <SectionHead
        icon="🔔"
        title={`Notifications ${unread.length > 0 ? `(${unread.length} unread)` : ''}`}
        right={unread.length > 0 && (
          <button onClick={onReadAll} className="text-xs text-blush-600 font-semibold hover:text-blush-800 transition-colors">
            Mark all read
          </button>
        )}
      />

      {notifs.length === 0 ? (
        <div className="text-center py-6 text-sm text-gray-400">
          <div className="text-3xl mb-2">🔕</div>
          No notifications yet. Status updates will appear here.
        </div>
      ) : (
        <div className="space-y-2 max-h-72 overflow-y-auto pr-1 scrollbar-hide">
          {notifs.map(n => (
            <div
              key={n.id}
              className={`flex items-start gap-3 p-3 rounded-xl border transition-all
                ${n.readAt ? 'opacity-60' : ''}
                ${TYPE_STYLE[n.type] || TYPE_STYLE.info}`}
            >
              <span className="text-base flex-shrink-0 mt-0.5">{TYPE_ICON[n.type] || 'ℹ️'}</span>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-semibold leading-snug">{n.message}</div>
                <div className="flex items-center gap-2 mt-1 text-xs opacity-70">
                  <span>{fmtTime(n.createdAt)}</span>
                  {n.reqId && <span className="font-mono">{n.reqId}</span>}
                  {!n.online && (
                    <span className="ml-auto text-xs font-bold text-orange-600">📴 Offline — pending sync</span>
                  )}
                  {n.online && (
                    <span className="ml-auto text-xs font-bold text-green-600">🌐 Online</span>
                  )}
                </div>
              </div>
              {!n.readAt && (
                <button
                  onClick={() => onRead(n.id)}
                  className="flex-shrink-0 w-5 h-5 rounded-full bg-white/60 hover:bg-white text-xs flex items-center justify-center font-bold transition-colors"
                  title="Mark as read"
                >×</button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ════════════════════════════════════════════════════════════
// SECTION F — Coordinator Integration Panel
// ════════════════════════════════════════════════════════════
function CoordinatorPanel({ req, onAdvance }) {
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState('')

  const timeline = buildTimeline(req)
  const current  = timeline.find(s => s.current)
  const nextIdx  = timeline.findIndex(s => s.current) + 1
  const next     = nextIdx < timeline.length ? timeline[nextIdx] : null
  const isDone   = req.status === 'resolved'

  async function handleAdvance() {
    setLoading(true)
    await new Promise(r => setTimeout(r, 900))
    onAdvance(req.id)
    if (next) {
      pushNotification(req.id, `Status updated: ${next.icon} ${next.label}`, 'success')
    }
    setMsg(`Stage advanced → ${next?.label || 'Resolved'} ✅`)
    setLoading(false)
    setTimeout(() => setMsg(''), 3000)
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5">
      <SectionHead icon="🤖" title="Coordinator Integration" />

      <div className="space-y-3">
        {/* Connected agents */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            { agent: 'CoordinatorAgent', icon: '🤝', label: 'Coordinator', active: true },
            { agent: 'VehicleAgent',     icon: '🚤', label: 'Vehicle',     active: !!req.assignedVehicle },
            { agent: 'SupplyAgent',      icon: '📦', label: 'Supply',      active: !!req.agentPlanId },
            { agent: 'RouteAgent',       icon: '🗺️', label: 'Route',       active: !!req.agentPlanId },
          ].map(a => (
            <div key={a.agent} className={`flex flex-col items-center gap-1 p-3 rounded-xl border text-xs font-semibold text-center transition-all
              ${a.active ? 'bg-blush-50 border-blush-200 text-blush-700' : 'bg-gray-50 border-gray-200 text-gray-400'}`}>
              <span className="text-xl">{a.icon}</span>
              <span>{a.label}</span>
              <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${a.active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                {a.active ? 'Active' : 'Idle'}
              </span>
            </div>
          ))}
        </div>

        {/* Current + next stage */}
        <div className="bg-gray-50 rounded-xl p-3 text-xs space-y-1 border border-gray-100">
          <div className="flex items-center justify-between">
            <span className="text-gray-500">Current Stage</span>
            <span className="font-semibold text-blush-700">{current?.icon} {current?.label || '—'}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-gray-500">Next Stage</span>
            <span className="font-semibold text-gray-700">{next?.icon} {next?.label || 'Complete'}</span>
          </div>
          {req.lastTrackingUpdatedAt && (
            <div className="flex items-center justify-between pt-1 border-t border-gray-200">
              <span className="text-gray-500">Last Updated</span>
              <span className="font-semibold text-gray-600">{fmtDate(req.lastTrackingUpdatedAt)}</span>
            </div>
          )}
          {req.lastUpdateChannel && (
            <div className="flex items-center justify-between">
              <span className="text-gray-500">Update Channel</span>
              <span className={`font-bold ${req.lastUpdateChannel === 'online' ? 'text-green-600' : 'text-orange-600'}`}>
                {req.lastUpdateChannel === 'online' ? '🌐 Online' : '📴 Offline (pending sync)'}
              </span>
            </div>
          )}
        </div>

        {/* AI plan link */}
        {req.agentPlanId && (
          <div className="bg-navy-50 border border-navy-100 rounded-xl p-3 text-xs text-navy-700">
            <span className="font-bold">🤖 AI Plan: {req.agentPlanId}</span>
            <span className="ml-2 text-navy-500">— generated by CoordinatorAgent</span>
          </div>
        )}

        {/* Advance button */}
        {!isDone && next && (
          <button
            onClick={handleAdvance}
            disabled={loading}
            className="w-full py-3 rounded-xl bg-blush-500 hover:bg-blush-600 disabled:opacity-50 text-white font-bold text-sm transition-colors flex items-center justify-center gap-2 focus:outline-none focus:ring-4 focus:ring-blush-300"
          >
            {loading ? '⏳ Updating…' : `▶ Advance to "${next.label}"`}
          </button>
        )}
        {isDone && (
          <div className="text-center py-2 text-sm text-green-700 font-bold bg-green-50 rounded-xl border border-green-200">
            ✅ Request fully resolved
          </div>
        )}
        {msg && (
          <div className="text-center text-xs text-green-700 font-semibold bg-green-50 rounded-xl py-2 border border-green-200 animate-fade-in">
            {msg}
          </div>
        )}

        {/* Disclaimer */}
        <div className="text-xs text-amber-700 bg-amber-50 rounded-xl px-3 py-2 border border-amber-200">
          ⚠️ Stage advancement is simulated for the hackathon demo. In production, the Coordinator Agent would update this automatically based on real dispatch system events.
        </div>
      </div>
    </div>
  )
}

// ════════════════════════════════════════════════════════════
// SECTION G — Detail view header
// ════════════════════════════════════════════════════════════
function RequestDetailHeader({ req, onBack }) {
  const as = alertStyle(req)
  return (
    <div className={`${as.bg} border ${as.border} rounded-2xl p-4`}>
      <div className="flex items-start gap-4 flex-wrap">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-900 font-semibold transition-colors mt-1"
        >
          ← Back
        </button>
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <span className="text-3xl">{as.icon}</span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono font-bold text-lg text-gray-900">{req.id}</span>
              {req.sosFlag && (
                <span className="text-xs bg-red-600 text-white font-bold px-2 py-0.5 rounded-full">🆘 SOS</span>
              )}
              <span className={`text-xs px-2.5 py-1 rounded-full font-bold border ${as.badge}`}>
                {req.alertColor?.toUpperCase()} ALERT
              </span>
              <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${STATUS_BADGE[req.status] || 'bg-gray-100 text-gray-600'}`}>
                {req.status}
              </span>
              <SimBadge label="DEMO TRACKING" />
            </div>
            <div className="font-semibold text-gray-900 mt-1">{req.reportedBy}</div>
          </div>
        </div>
      </div>

      {/* Key facts */}
      <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
        {[
          ['📍 Location',   req.location],
          ['⏱ Submitted',  fmtDate(req.submittedAt)],
          ['👥 Affected',   `${req.peopleAffected} people`],
          ['🚨 Category',   req.category],
        ].map(([k, v]) => (
          <div key={k} className="bg-white/70 rounded-xl px-3 py-2 text-xs border border-white/50">
            <div className="text-gray-400 mb-0.5">{k}</div>
            <div className="font-semibold text-gray-800 capitalize truncate">{v}</div>
          </div>
        ))}
      </div>

      {req.description && (
        <div className="mt-3 bg-white/60 rounded-xl px-4 py-3 text-xs text-gray-700 leading-relaxed border border-white/50">
          {req.description}
        </div>
      )}
    </div>
  )
}

// ════════════════════════════════════════════════════════════
// TAB SYSTEM inside detail view
// ════════════════════════════════════════════════════════════
const DETAIL_TABS = [
  { id: 'timeline', label: 'Timeline',  icon: '📋' },
  { id: 'vehicle',  label: 'Vehicle',   icon: '🚤' },
  { id: 'supplies', label: 'Supplies',  icon: '📦' },
  { id: 'coord',    label: 'Coordinator',icon:'🤖' },
]

function DetailTabs({ active, onChange }) {
  return (
    <div className="flex gap-1 bg-gray-100 rounded-xl p-1 overflow-x-auto">
      {DETAIL_TABS.map(t => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap
            ${active === t.id
              ? 'bg-white text-blush-700 shadow-sm border border-blush-100'
              : 'text-gray-500 hover:text-gray-700'}`}
        >
          {t.icon} {t.label}
        </button>
      ))}
    </div>
  )
}

// ════════════════════════════════════════════════════════════
// MAIN PAGE
// ════════════════════════════════════════════════════════════
export default function ResQTrackPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  const [requests,  setRequests]  = useState([])
  const [vehicles,  setVehicles]  = useState([])
  const [notifs,    setNotifs]    = useState([])
  const [selected,  setSelected]  = useState(null)
  const [tab,       setTab]       = useState('timeline')
  const [filter,    setFilter]    = useState('all')   // all | pending | in-progress | resolved
  const [search,    setSearch]    = useState('')
  const [tick,      setTick]      = useState(0)

  const reload = useCallback(() => {
    setRequests(getRequests())
    setVehicles(getVehicles())
    setNotifs(getNotifications())
  }, [])

  // Auto-refresh every 4 s
  useEffect(() => {
    reload()
    const t = setInterval(() => { reload(); setTick(n => n + 1) }, 4000)
    return () => clearInterval(t)
  }, [reload])

  // Deep-link: ?req=REQ-001
  useEffect(() => {
    const reqId = searchParams.get('req')
    if (reqId && requests.length > 0) {
      const found = requests.find(r => r.id === reqId)
      if (found) setSelected(found)
    }
  }, [searchParams, requests])

  // Keep selected in sync with fresh data
  useEffect(() => {
    if (selected) {
      const fresh = requests.find(r => r.id === selected.id)
      if (fresh) setSelected(fresh)
    }
  }, [requests])

  function selectReq(req) {
    setSelected(req)
    setTab('timeline')
    setSearchParams({ req: req.id }, { replace: true })
  }

  function clearSelection() {
    setSelected(null)
    setSearchParams({}, { replace: true })
  }

  function handleAdvance(reqId) {
    advanceRequestStage(reqId)
    reload()
  }

  // Filtered list
  const filteredRequests = requests.filter(r => {
    const matchStatus = filter === 'all' || r.status === filter
    const q = search.toLowerCase()
    const matchSearch = !q ||
      r.id.toLowerCase().includes(q) ||
      r.reportedBy?.toLowerCase().includes(q) ||
      r.location?.toLowerCase().includes(q) ||
      r.category?.toLowerCase().includes(q)
    return matchStatus && matchSearch
  })

  const unreadCount = notifs.filter(n => !n.readAt).length

  // ── Render ────────────────────────────────────────────────
  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-5 animate-fade-in">

      {/* Page header */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blush-500 to-navy-700 rounded-2xl flex items-center justify-center text-white text-xl shadow-sm">
            🔍
          </div>
          <div>
            <h1 className="font-bold text-navy-900 font-display text-xl leading-none">ResQTrack</h1>
            <p className="text-xs text-gray-500 mt-0.5">Emergency Request Tracking System</p>
          </div>
        </div>

        {/* Notification bell */}
        <div className="ml-auto flex items-center gap-2">
          <div className="relative">
            <button
              onClick={() => setSelected(null)}
              className="relative flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blush-50 border border-blush-200 text-blush-700 text-xs font-bold hover:bg-blush-100 transition-colors"
            >
              🔔 Notifications
              {unreadCount > 0 && (
                <span className="w-5 h-5 bg-blush-500 text-white rounded-full flex items-center justify-center text-xs font-bold">
                  {unreadCount}
                </span>
              )}
            </button>
          </div>
          <button
            onClick={() => navigate('/report')}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold hover:bg-red-700 transition-colors shadow-sm"
          >
            🚨 New Report
          </button>
        </div>
      </div>

      {/* Prototype disclaimer */}
      <div className="bg-amber-50 border border-amber-300 rounded-2xl p-3 flex items-start gap-2 text-xs text-amber-700">
        <span className="text-base flex-shrink-0">⚠️</span>
        <span>
          <strong>Hackathon Prototype.</strong> Tracking stages, vehicle movement and ETAs are
          simulated. No real dispatch or GPS system is connected. Stage updates do not contact real emergency services.
        </span>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { icon:'📋', label:'Total Requests', value: requests.length,                                    color:'blush' },
          { icon:'⏳', label:'Pending',         value: requests.filter(r=>r.status==='pending').length,   color:'orange'},
          { icon:'🔄', label:'In Progress',     value: requests.filter(r=>r.status==='in-progress').length,color:'blue' },
          { icon:'✅', label:'Resolved',         value: requests.filter(r=>r.status==='resolved').length, color:'green' },
        ].map(s => {
          const bg   = s.color==='blush'?'bg-blush-50':s.color==='orange'?'bg-orange-50':s.color==='blue'?'bg-blue-50':'bg-green-50'
          const text = s.color==='blush'?'text-blush-700':s.color==='orange'?'text-orange-700':s.color==='blue'?'text-blue-700':'text-green-700'
          return (
            <div key={s.label} className={`${bg} rounded-2xl p-4 border border-white shadow-card text-center`}>
              <div className="text-2xl mb-1">{s.icon}</div>
              <div className={`text-2xl font-bold font-display ${text}`}>{s.value}</div>
              <div className="text-xs font-semibold text-gray-500 mt-0.5">{s.label}</div>
            </div>
          )
        })}
      </div>

      {/* Main layout: list + detail */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">

        {/* ── Left: request list ── */}
        <div className="lg:col-span-2 space-y-3">
          {/* Filters */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-3 space-y-2">
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="🔍 Search by ID, name or location…"
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blush-300"
            />
            <div className="flex gap-1 overflow-x-auto pb-0.5">
              {['all','pending','in-progress','resolved'].map(f => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all capitalize
                    ${filter === f
                      ? 'bg-blush-500 text-white shadow-sm'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {/* Request cards */}
          <div className="space-y-2 max-h-[70vh] overflow-y-auto pr-1 scrollbar-hide">
            {filteredRequests.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center text-gray-400 text-sm">
                <div className="text-3xl mb-2">📭</div>
                No requests match your filter.
              </div>
            ) : (
              filteredRequests.map(req => (
                <RequestCard
                  key={req.id}
                  req={req}
                  selected={selected?.id === req.id}
                  onClick={selectReq}
                />
              ))
            )}
          </div>
        </div>

        {/* ── Right: detail / notifications ── */}
        <div className="lg:col-span-3 space-y-4">
          {!selected ? (
            /* No selection — show notifications */
            <NotificationsPanel
              notifs={notifs}
              onRead={id => { markNotificationRead(id); reload() }}
              onReadAll={() => { markAllNotificationsRead(); reload() }}
            />
          ) : (
            /* Detail view */
            <div className="space-y-4">
              <RequestDetailHeader req={selected} onBack={clearSelection} />
              <DetailTabs active={tab} onChange={setTab} />

              {tab === 'timeline' && (
                <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5">
                  <SectionHead icon="📋" title="Request Status Timeline" />
                  <StageTimeline timeline={buildTimeline(selected)} />
                </div>
              )}

              {tab === 'vehicle' && (
                <VehiclePanel req={selected} vehicles={vehicles} />
              )}

              {tab === 'supplies' && (
                <SupplyPanel req={selected} />
              )}

              {tab === 'coord' && (
                <CoordinatorPanel
                  req={selected}
                  onAdvance={handleAdvance}
                />
              )}

              {/* Notifications inline */}
              <NotificationsPanel
                notifs={notifs.filter(n => n.reqId === selected.id)}
                onRead={id => { markNotificationRead(id); reload() }}
                onReadAll={() => { markAllNotificationsRead(); reload() }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
