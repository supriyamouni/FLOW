// ============================================================
// ResQLink – Offline Emergency Communication Network
// ⚠️  HACKATHON PROTOTYPE
//     All radio / LoRa / satellite panels are SIMULATED.
//     No real transmissions occur unless compatible hardware
//     and an integration gateway are physically connected.
// ============================================================

import React, { useState, useEffect, useCallback } from 'react'
import {
  getCommsData,
  addPendingMessage,
  markMessageDelivered,
  addRadioMessage,
  syncPendingMessages,
} from '../data/resqflowData'

// ── Utility helpers ──────────────────────────────────────────
function fmtTime(iso) {
  if (!iso) return '—'
  const d = new Date(iso)
  return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
}
function fmtDate(iso) {
  if (!iso) return 'Never'
  const d = new Date(iso)
  return d.toLocaleString('en-IN', {
    day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit',
  })
}
const PRIORITY_STYLES = {
  critical: 'bg-red-100 text-red-700 border-red-300',
  high:     'bg-orange-100 text-orange-700 border-orange-300',
  medium:   'bg-yellow-100 text-yellow-700 border-yellow-300',
  low:      'bg-green-100 text-green-700 border-green-300',
}
const STATUS_STYLES = {
  pending:   'bg-red-50  text-red-600',
  queued:    'bg-gray-100 text-gray-600',
  relaying:  'bg-blue-50 text-blue-600',
  delivered: 'bg-green-50 text-green-700',
}
const STATUS_ICONS = { pending: '⏳', queued: '📥', relaying: '🔄', delivered: '✅' }

// ── Sim-only banner component ────────────────────────────────
function SimBanner({ icon, text }) {
  return (
    <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-xs text-amber-700 font-medium">
      <span className="text-base flex-shrink-0">{icon}</span>
      <span>{text}</span>
    </div>
  )
}

// ── Section header ───────────────────────────────────────────
function SectionHeader({ icon, title, badge }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <span className="text-xl">{icon}</span>
      <h2 className="font-bold text-navy-900 font-display text-base">{title}</h2>
      {badge && (
        <span className="ml-auto text-xs bg-blush-100 text-blush-700 font-semibold px-2.5 py-0.5 rounded-full border border-blush-200">
          {badge}
        </span>
      )}
    </div>
  )
}

// ── Dashboard stat card ──────────────────────────────────────
function CommStat({ icon, label, value, sub, color = 'blush' }) {
  const bg = color === 'green' ? 'bg-green-50' : color === 'blue' ? 'bg-blue-50' : color === 'orange' ? 'bg-orange-50' : 'bg-blush-50'
  const text = color === 'green' ? 'text-green-700' : color === 'blue' ? 'text-blue-700' : color === 'orange' ? 'text-orange-700' : 'text-blush-700'
  return (
    <div className={`${bg} rounded-2xl p-4 flex items-start gap-3 border border-white shadow-card`}>
      <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center text-xl flex-shrink-0 shadow-sm border border-white`}>
        {icon}
      </div>
      <div>
        <div className={`text-2xl font-bold font-display ${text}`}>{value}</div>
        <div className="text-xs font-semibold text-gray-700">{label}</div>
        {sub && <div className="text-xs text-gray-400 mt-0.5">{sub}</div>}
      </div>
    </div>
  )
}

// ════════════════════════════════════════════════════════════
// SECTION A — Network Status
// ════════════════════════════════════════════════════════════
function NetworkStatus({ online, lastSync }) {
  const [mobile, setMobile] = useState('checking')

  useEffect(() => {
    // navigator.connection is optional and not universally supported
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection
    if (conn) {
      setMobile(conn.effectiveType || 'unknown')
    } else {
      setMobile('unavailable')
    }
    const handleChange = () => {
      if (conn) setMobile(conn.effectiveType || 'unknown')
    }
    conn?.addEventListener('change', handleChange)
    return () => conn?.removeEventListener('change', handleChange)
  }, [])

  const netStatus = online ? 'Online' : 'Offline'
  const netColor  = online ? 'green' : 'red'
  const netIcon   = online ? '🟢' : '🔴'

  const mobileLabel =
    mobile === 'unavailable' ? 'API unavailable'
    : mobile === 'checking' ? 'Detecting…'
    : mobile === '4g' ? '4G / LTE'
    : mobile === '3g' ? '3G'
    : mobile === '2g' ? '2G (slow)'
    : mobile === 'slow-2g' ? 'Slow 2G'
    : mobile

  const connectivity =
    !online ? 'Offline — using local storage'
    : mobile === '4g' ? 'Full Connectivity'
    : mobile === '3g' ? 'Limited Connectivity'
    : mobile === '2g' || mobile === 'slow-2g' ? 'Very Limited'
    : 'Online'

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5">
      <SectionHeader icon="📡" title="Network Status" />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {/* Internet */}
        <div className={`rounded-xl p-4 border ${online ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
          <div className="text-xs font-semibold text-gray-500 mb-1">Internet</div>
          <div className={`flex items-center gap-2 font-bold text-sm ${online ? 'text-green-700' : 'text-red-700'}`}>
            <span>{netIcon}</span> {netStatus}
          </div>
          <div className="text-xs text-gray-400 mt-1">Browser connectivity</div>
        </div>
        {/* Mobile */}
        <div className="rounded-xl p-4 border bg-blue-50 border-blue-200">
          <div className="text-xs font-semibold text-gray-500 mb-1">Mobile Network</div>
          <div className="flex items-center gap-2 font-bold text-sm text-blue-700">
            <span>📱</span> {mobileLabel}
          </div>
          <div className="text-xs text-gray-400 mt-1">Network Information API</div>
        </div>
        {/* Connectivity */}
        <div className={`rounded-xl p-4 border ${online ? 'bg-blush-50 border-blush-200' : 'bg-orange-50 border-orange-200'}`}>
          <div className="text-xs font-semibold text-gray-500 mb-1">Connectivity</div>
          <div className={`flex items-center gap-2 font-bold text-sm ${online ? 'text-blush-700' : 'text-orange-700'}`}>
            <span>{online ? '✅' : '⚠️'}</span> {connectivity}
          </div>
          <div className="text-xs text-gray-400 mt-1">Last sync: {fmtDate(lastSync)}</div>
        </div>
      </div>
    </div>
  )
}

// ════════════════════════════════════════════════════════════
// SECTION B — Radio Communication
// ════════════════════════════════════════════════════════════
function RadioPanel({ radioMessages, onSave }) {
  const [text, setText] = useState('')
  const [channel, setChannel] = useState('VHF CH 16')
  const [saved, setSaved] = useState(false)

  function handleSave() {
    if (!text.trim()) return
    onSave(text.trim())
    setText('')
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5">
      <SectionHeader icon="📻" title="Radio Communication" badge="Simulated" />

      <SimBanner
        icon="⚠️"
        text="Actual radio transmission requires a compatible VHF/UHF radio connected via a hardware integration gateway (e.g. Direwolf TNC, RigBlaster). Messages below are saved locally only."
      />

      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Status */}
        <div className="rounded-xl bg-gray-50 border border-gray-200 p-4">
          <div className="text-xs font-semibold text-gray-500 mb-3">Radio Status</div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-gray-500">Hardware</span><span className="font-semibold text-orange-600">Not Connected</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Channel</span>
              <select
                value={channel}
                onChange={e => setChannel(e.target.value)}
                className="text-xs border border-gray-200 rounded-lg px-2 py-1 font-semibold text-navy-700 bg-white"
              >
                {['VHF CH 16','VHF CH 22','UHF 446 MHz','HF 14 MHz'].map(c => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="flex justify-between"><span className="text-gray-500">Signal</span><span className="font-semibold text-gray-400">— dBm</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Mode</span><span className="font-semibold text-gray-600">Offline Save</span></div>
          </div>
        </div>

        {/* Compose */}
        <div className="rounded-xl bg-blush-50 border border-blush-200 p-4">
          <div className="text-xs font-semibold text-blush-700 mb-2">Compose Emergency Message</div>
          <textarea
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="Type emergency message… (saved locally, not transmitted)"
            rows={3}
            className="w-full text-xs rounded-lg border border-blush-200 bg-white p-2 resize-none focus:outline-none focus:ring-2 focus:ring-blush-300"
          />
          <button
            onClick={handleSave}
            disabled={!text.trim()}
            className="mt-2 w-full py-2 rounded-xl bg-blush-500 text-white text-xs font-bold hover:bg-blush-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {saved ? '✅ Saved Locally' : '💾 Save Message Locally'}
          </button>
        </div>
      </div>

      {/* Saved radio messages */}
      {radioMessages.length > 0 && (
        <div className="mt-4">
          <div className="text-xs font-semibold text-gray-500 mb-2">Locally Saved Radio Messages</div>
          <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
            {radioMessages.map(m => (
              <div key={m.id} className="flex items-start gap-2 bg-gray-50 rounded-xl px-3 py-2 border border-gray-100 text-xs">
                <span className="text-gray-400 flex-shrink-0 mt-0.5">{fmtTime(m.savedAt)}</span>
                <span className="text-gray-700">{m.text}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ════════════════════════════════════════════════════════════
// SECTION C — LoRa Mesh Network (SVG visualisation)
// ════════════════════════════════════════════════════════════
function LoRaMesh({ nodes, links, animatedPath }) {
  const W = 630, H = 340

  // Scale nodes to fit the SVG viewBox
  const scaleX = x => (x / 630) * W
  const scaleY = y => (y / 340) * H

  const nodeById = Object.fromEntries(nodes.map(n => [n.id, n]))

  const nodeColor = s => s === 'active' ? '#e07a95' : s === 'inactive' ? '#d1d5db' : '#60a5fa'
  const nodeBorder = s => s === 'active' ? '#a83a57' : '#9ca3af'

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5">
      <SectionHeader icon="📶" title="LoRa Mesh Network" badge="Simulated Demo" />

      <SimBanner
        icon="🔬"
        text="This is a visual demonstration only. Actual LoRa mesh communication requires LoRa-compatible radio modules (e.g. Semtech SX1276, RAK811) and a configured ChirpStack or similar gateway. No real radio signals are being transmitted."
      />

      {/* Legend */}
      <div className="flex flex-wrap gap-4 mt-3 mb-3 text-xs">
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-blush-500 inline-block" /> Active Node</span>
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-gray-300 inline-block" /> Inactive</span>
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-blue-400 inline-block" /> Relay Node</span>
        <span className="flex items-center gap-1.5">
          <svg width="20" height="4"><line x1="0" y1="2" x2="20" y2="2" stroke="#e07a95" strokeWidth="2" /></svg>
          Active Link
        </span>
        <span className="flex items-center gap-1.5">
          <svg width="20" height="4"><line x1="0" y1="2" x2="20" y2="2" stroke="#d1d5db" strokeWidth="2" strokeDasharray="4,2" /></svg>
          Inactive Link
        </span>
      </div>

      {/* SVG map */}
      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-full" style={{ minWidth: '320px', height: 'auto' }}>
          {/* Links */}
          {links.map((l, i) => {
            const a = nodeById[l.from], b = nodeById[l.to]
            if (!a || !b) return null
            const isActive = a.status === 'active' && b.status === 'active'
            const isAnimated = animatedPath?.includes(l.from) && animatedPath?.includes(l.to)
            return (
              <g key={i}>
                <line
                  x1={scaleX(a.x)} y1={scaleY(a.y)}
                  x2={scaleX(b.x)} y2={scaleY(b.y)}
                  stroke={isActive ? '#f4a7b9' : '#e5e7eb'}
                  strokeWidth={isAnimated ? 3 : 1.5}
                  strokeDasharray={isActive ? undefined : '5,3'}
                />
                {isAnimated && (
                  <circle r="5" fill="#dc2626">
                    <animateMotion dur="1.8s" repeatCount="indefinite">
                      <mpath href={`#link-${i}`} />
                    </animateMotion>
                  </circle>
                )}
              </g>
            )
          })}

          {/* Nodes */}
          {nodes.map(n => {
            const cx = scaleX(n.x), cy = scaleY(n.y)
            const isRelay = n.relay
            const r = isRelay ? 18 : 24
            return (
              <g key={n.id}>
                {n.status === 'active' && (
                  <circle cx={cx} cy={cy} r={r + 8} fill={nodeColor(n.status)} opacity="0.15">
                    <animate attributeName="r" values={`${r+4};${r+12};${r+4}`} dur="2.4s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.2;0;0.2" dur="2.4s" repeatCount="indefinite" />
                  </circle>
                )}
                <circle
                  cx={cx} cy={cy} r={r}
                  fill={isRelay ? '#eff6ff' : '#fdf2f4'}
                  stroke={nodeBorder(n.status)}
                  strokeWidth={n.status === 'active' ? 2 : 1}
                />
                <text x={cx} y={cy + 1} textAnchor="middle" dominantBaseline="middle" fontSize="14">
                  {isRelay ? '🔁' : n.label.includes('Rescue') ? '🏥' : '🏘️'}
                </text>
                <text x={cx} y={cy + r + 11} textAnchor="middle" fontSize="9" fill="#374151" fontWeight="600">
                  {n.label}
                </text>
                <text x={cx} y={cy + r + 20} textAnchor="middle" fontSize="8" fill={n.status === 'active' ? '#16a34a' : '#9ca3af'}>
                  {n.status}
                </text>
              </g>
            )
          })}
        </svg>
      </div>

      {/* Node list */}
      <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2">
        {nodes.map(n => (
          <div key={n.id} className={`flex items-center gap-2 rounded-xl px-3 py-2 border text-xs font-medium
            ${n.status === 'active' ? 'bg-blush-50 border-blush-200 text-blush-800' : 'bg-gray-50 border-gray-200 text-gray-500'}`}>
            <span className={`w-2 h-2 rounded-full flex-shrink-0 ${n.status === 'active' ? 'bg-blush-500' : 'bg-gray-300'}`} />
            <span className="truncate">{n.label}</span>
            {n.relay && <span className="ml-auto text-blue-400 text-xs">relay</span>}
          </div>
        ))}
      </div>
    </div>
  )
}

// ════════════════════════════════════════════════════════════
// SECTION D — Satellite Communication
// ════════════════════════════════════════════════════════════
function SatellitePanel() {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5">
      <SectionHeader icon="🛰️" title="Satellite Communication" badge="Hardware Required" />

      <SimBanner
        icon="🛰️"
        text="Satellite connectivity requires a certified satellite terminal (e.g. Iridium GO!, BGAN terminal, or Globalstar STX3). Without hardware, this panel shows a planning interface only. No satellite messages are being sent or received."
      />

      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Status panel */}
        <div className="rounded-xl bg-gray-50 border border-gray-200 p-4 space-y-3">
          <div className="text-xs font-semibold text-gray-500 mb-1">Terminal Status</div>
          {[
            ['Terminal', 'Not Detected', 'text-gray-400'],
            ['Signal Strength', '—', 'text-gray-400'],
            ['Service Provider', '—', 'text-gray-400'],
            ['Data Plan', 'Not Activated', 'text-gray-400'],
            ['Last Contact', 'Never', 'text-gray-400'],
          ].map(([k, v, cls]) => (
            <div key={k} className="flex justify-between text-xs">
              <span className="text-gray-500">{k}</span>
              <span className={`font-semibold ${cls}`}>{v}</span>
            </div>
          ))}
        </div>

        {/* Info panel */}
        <div className="rounded-xl bg-blue-50 border border-blue-200 p-4">
          <div className="text-xs font-semibold text-blue-700 mb-2">📋 Supported Networks</div>
          <ul className="space-y-1.5 text-xs text-blue-800">
            {[
              ['🌍', 'Iridium SBD / Iridium Go', 'Global L-band'],
              ['🌍', 'Inmarsat BGAN', 'Global Ka-band'],
              ['🌍', 'Globalstar SPOT', 'Regional'],
              ['🌍', 'Starlink (emergency mode)', 'Ku/Ka-band'],
            ].map(([ico, name, band]) => (
              <li key={name} className="flex items-center gap-2">
                <span>{ico}</span>
                <span className="font-medium">{name}</span>
                <span className="text-blue-500 ml-auto">{band}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 text-xs text-blue-600 bg-blue-100 rounded-lg p-2">
            When hardware is connected, this interface will show real signal strength and enable two-way messaging.
          </div>
        </div>
      </div>
    </div>
  )
}

// ════════════════════════════════════════════════════════════
// SECTION E — Offline Emergency Mode
// ════════════════════════════════════════════════════════════
function OfflineMode({ pending, delivered, online, onSync, onDeliver, onAdd }) {
  const [form, setForm] = useState({ text: '', priority: 'high', channel: 'LoRa', origin: 'Village A' })
  const [adding, setAdding] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [syncCount, setSyncCount] = useState(null)

  function handleAdd() {
    if (!form.text.trim()) return
    onAdd({ ...form, destination: 'Rescue Centre' })
    setForm({ text: '', priority: 'high', channel: 'LoRa', origin: 'Village A' })
    setAdding(false)
  }

  async function handleSync() {
    setSyncing(true)
    setSyncCount(null)
    await new Promise(r => setTimeout(r, 1200))
    const count = onSync()
    setSyncCount(count)
    setSyncing(false)
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5">
      <SectionHeader icon="📴" title="Offline Emergency Mode" />

      <SimBanner
        icon="💡"
        text="Reports are saved to your device's local storage. They are NOT transmitted to the rescue centre until a confirmed internet connection is available and synchronisation completes. 'Pending' messages have NOT reached anyone yet."
      />

      {/* Controls */}
      <div className="flex flex-wrap gap-2 mt-4 mb-4">
        <button
          onClick={() => setAdding(a => !a)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blush-500 text-white text-xs font-bold hover:bg-blush-600 transition-colors"
        >
          ➕ New Offline Report
        </button>
        <button
          onClick={handleSync}
          disabled={!online || syncing}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-navy-700 text-white text-xs font-bold hover:bg-navy-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {syncing ? '⏳ Syncing…' : '🔄 Sync Now'}
        </button>
        {!online && <span className="text-xs text-orange-600 font-medium flex items-center gap-1">⚠️ Offline — sync unavailable</span>}
        {syncCount !== null && <span className="text-xs text-green-600 font-medium flex items-center gap-1">✅ {syncCount} message(s) synced</span>}
      </div>

      {/* Add form */}
      {adding && (
        <div className="mb-4 bg-blush-50 border border-blush-200 rounded-xl p-4 animate-fade-in">
          <div className="text-xs font-semibold text-blush-700 mb-3">New Offline Emergency Report</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
            <div>
              <label className="text-xs text-gray-500 font-medium block mb-1">Origin</label>
              <select value={form.origin} onChange={e => setForm(f => ({...f, origin: e.target.value}))}
                className="w-full text-xs border border-blush-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blush-300">
                <option>Village A</option><option>Village B</option><option>Outpost C</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-500 font-medium block mb-1">Priority</label>
              <select value={form.priority} onChange={e => setForm(f => ({...f, priority: e.target.value}))}
                className="w-full text-xs border border-blush-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blush-300">
                <option value="critical">Critical</option><option value="high">High</option>
                <option value="medium">Medium</option><option value="low">Low</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs text-gray-500 font-medium block mb-1">Message</label>
              <textarea rows={3} value={form.text} onChange={e => setForm(f => ({...f, text: e.target.value}))}
                placeholder="Describe the emergency…"
                className="w-full text-xs border border-blush-200 rounded-lg px-3 py-2 bg-white resize-none focus:outline-none focus:ring-2 focus:ring-blush-300" />
            </div>
            <div>
              <label className="text-xs text-gray-500 font-medium block mb-1">Preferred Channel</label>
              <select value={form.channel} onChange={e => setForm(f => ({...f, channel: e.target.value}))}
                className="w-full text-xs border border-blush-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-blush-300">
                <option>LoRa</option><option>Radio</option><option>Satellite</option><option>Internet</option>
              </select>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={handleAdd} className="px-4 py-2 rounded-xl bg-blush-500 text-white text-xs font-bold hover:bg-blush-600 transition-colors">Save Locally</button>
            <button onClick={() => setAdding(false)} className="px-4 py-2 rounded-xl bg-gray-100 text-gray-600 text-xs font-semibold hover:bg-gray-200 transition-colors">Cancel</button>
          </div>
        </div>
      )}

      {/* Pending list */}
      <div className="mb-4">
        <div className="text-xs font-semibold text-gray-500 mb-2">
          Pending Messages <span className="ml-1 bg-orange-100 text-orange-700 rounded-full px-2 py-0.5">{pending.length}</span>
        </div>
        {pending.length === 0 ? (
          <div className="text-xs text-gray-400 text-center py-4">No pending messages</div>
        ) : (
          <div className="space-y-2">
            {pending.map(m => (
              <div key={m.id} className="flex items-start gap-3 bg-orange-50 border border-orange-200 rounded-xl px-4 py-3">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${PRIORITY_STYLES[m.priority] || PRIORITY_STYLES.medium}`}>{m.priority}</span>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${STATUS_STYLES[m.status] || STATUS_STYLES.queued}`}>{STATUS_ICONS[m.status]} {m.status}</span>
                    <span className="text-xs text-gray-400">{m.origin} → {m.destination}</span>
                    <span className="text-xs text-gray-400 ml-auto">{fmtTime(m.createdAt)}</span>
                  </div>
                  <div className="text-xs text-gray-700">{m.text}</div>
                </div>
                {online && m.status !== 'delivered' && (
                  <button
                    onClick={() => onDeliver(m.id)}
                    className="flex-shrink-0 px-3 py-1.5 rounded-lg bg-green-500 text-white text-xs font-bold hover:bg-green-600 transition-colors"
                    title="Mark as delivered (simulate successful transmission)"
                  >✅ Mark Delivered</button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delivered list */}
      <div>
        <div className="text-xs font-semibold text-gray-500 mb-2">
          Delivered Messages <span className="ml-1 bg-green-100 text-green-700 rounded-full px-2 py-0.5">{delivered.length}</span>
        </div>
        {delivered.length === 0 ? (
          <div className="text-xs text-gray-400 text-center py-3">None yet</div>
        ) : (
          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
            {delivered.map(m => (
              <div key={m.id} className="flex items-start gap-3 bg-green-50 border border-green-200 rounded-xl px-4 py-2.5">
                <span className="text-sm flex-shrink-0">✅</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-xs font-semibold text-green-700">{m.origin} → {m.destination}</span>
                    <span className="text-xs text-gray-400 ml-auto">Delivered {fmtTime(m.deliveredAt)}</span>
                  </div>
                  <div className="text-xs text-gray-600 truncate">{m.text}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ════════════════════════════════════════════════════════════
// SECTION F — Smart Message Relay Demo
// ════════════════════════════════════════════════════════════
const RELAY_STEPS = [
  { id: 0, label: 'Village A',    icon: '🏘️', desc: 'Report created & saved locally' },
  { id: 1, label: 'LoRa Node 1', icon: '📶', desc: 'Packet transmitted via LoRa (915 MHz)' },
  { id: 2, label: 'Village B',   icon: '🏘️', desc: 'Received and re-broadcast to gateway' },
  { id: 3, label: 'LoRa Node 2', icon: '📶', desc: 'Multi-hop relay to rescue subnet' },
  { id: 4, label: 'Rescue Centre',icon: '🏥', desc: 'Message received and acknowledged' },
]

function SmartRelayDemo() {
  const [step, setStep] = useState(-1)
  const [running, setRunning] = useState(false)
  const [done, setDone] = useState(false)

  async function runDemo() {
    setStep(-1); setDone(false); setRunning(true)
    for (let i = 0; i < RELAY_STEPS.length; i++) {
      await new Promise(r => setTimeout(r, 1000))
      setStep(i)
    }
    setDone(true); setRunning(false)
  }

  function reset() { setStep(-1); setDone(false) }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5">
      <SectionHeader icon="🔀" title="Smart Message Relay – Demo" badge="Simulation" />

      <SimBanner
        icon="🎬"
        text="This is a visual walkthrough showing how an emergency message would travel through a LoRa mesh network. No real data is transmitted. Each stage would require operational hardware nodes."
      />

      {/* Controls */}
      <div className="flex gap-2 mt-4 mb-5">
        <button
          onClick={runDemo}
          disabled={running}
          className="px-5 py-2 rounded-xl bg-blush-500 text-white text-xs font-bold hover:bg-blush-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          {running ? '⏳ Relaying…' : '▶ Run Demo'}
        </button>
        {done && (
          <button onClick={reset} className="px-4 py-2 rounded-xl bg-gray-100 text-gray-600 text-xs font-semibold hover:bg-gray-200 transition-colors">
            ↺ Reset
          </button>
        )}
      </div>

      {/* Step visualiser */}
      <div className="relative flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-0 overflow-x-auto">
        {RELAY_STEPS.map((s, i) => {
          const isActive  = step === i
          const isReached = step >= i
          const isLast    = i === RELAY_STEPS.length - 1
          return (
            <React.Fragment key={s.id}>
              <div className={`flex flex-col items-center transition-all duration-500 sm:flex-1 ${isActive ? 'scale-105' : ''}`}>
                <div className={`w-12 h-12 rounded-2xl border-2 flex items-center justify-center text-xl transition-all duration-500
                  ${isActive   ? 'bg-blush-500 border-blush-600 shadow-lg shadow-blush-200'
                  : isReached  ? 'bg-blush-100 border-blush-300'
                  : 'bg-gray-50 border-gray-200'}`}>
                  {s.icon}
                </div>
                <div className={`mt-1 text-xs font-bold text-center ${isReached ? 'text-blush-700' : 'text-gray-400'}`}>{s.label}</div>
                <div className="text-xs text-gray-400 text-center max-w-full sm:max-w-20 leading-tight">{isActive ? s.desc : ''}</div>
                {isActive && (
                  <div className="mt-1 text-xs bg-blush-500 text-white px-2 py-0.5 rounded-full animate-bounce-in">Active</div>
                )}
                {done && isLast && (
                  <div className="mt-1 text-xs bg-green-500 text-white px-2 py-0.5 rounded-full animate-bounce-in">Delivered ✅</div>
                )}
              </div>
              {!isLast && (
                <div className="hidden sm:flex items-center justify-center sm:flex-1 transition-all duration-500">
                  <div className={`h-1 w-full rounded-full transition-all duration-700 ${isReached && step > i ? 'bg-blush-400' : 'bg-gray-200'}`} />
                  <span className="text-xs text-gray-400 mx-1">📡</span>
                  <div className={`h-1 w-full rounded-full transition-all duration-700 ${isReached && step > i ? 'bg-blush-400' : 'bg-gray-200'}`} />
                </div>
              )}
            </React.Fragment>
          )
        })}
      </div>

      {done && (
        <div className="mt-5 p-3 bg-green-50 border border-green-200 rounded-xl text-xs text-green-700 font-semibold text-center animate-fade-in">
          ✅ Demo complete — message would be delivered to Rescue Centre via 2-hop LoRa relay
        </div>
      )}
    </div>
  )
}

// ════════════════════════════════════════════════════════════
// MAIN PAGE
// ════════════════════════════════════════════════════════════
export default function ResQLinkPage() {
  const [data, setData]   = useState(null)
  const [online, setOnline] = useState(navigator.onLine)

  // Load data
  const reload = useCallback(() => setData(getCommsData()), [])
  useEffect(() => {
    reload()
    const onOnline  = () => { setOnline(true);  reload() }
    const onOffline = () => { setOnline(false); reload() }
    window.addEventListener('online',  onOnline)
    window.addEventListener('offline', onOffline)
    return () => {
      window.removeEventListener('online',  onOnline)
      window.removeEventListener('offline', onOffline)
    }
  }, [reload])

  if (!data) return <div className="p-8 text-center text-gray-400">Loading…</div>

  const { pendingMessages, deliveredMessages, loraNodes, loraLinks, radioMessages, lastSync } = data

  function handleAddPending(msg) { addPendingMessage(msg); reload() }
  function handleDeliver(id)     { markMessageDelivered(id); reload() }
  function handleSaveRadio(text) { addRadioMessage(text); reload() }
  function handleSync()          { const n = syncPendingMessages(); reload(); return n }

  // Dashboard stats
  const activeNodes = loraNodes.filter(n => n.status === 'active').length

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6 animate-fade-in">

      {/* Page header */}
      <div className="flex flex-wrap items-start gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="w-10 h-10 bg-gradient-to-br from-blush-500 to-navy-700 rounded-2xl flex items-center justify-center text-white text-xl shadow-sm">
              📡
            </div>
            <div>
              <h1 className="font-bold text-navy-900 font-display text-xl leading-none">ResQLink</h1>
              <p className="text-xs text-gray-500 mt-0.5">Offline Emergency Communication Network</p>
            </div>
          </div>
        </div>
        {/* Online badge */}
        <div className={`ml-auto flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-bold
          ${online ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-700'}`}>
          <span className={`w-2 h-2 rounded-full ${online ? 'bg-green-500' : 'bg-red-500'}`} />
          {online ? 'Internet Online' : 'Internet Offline'}
        </div>
      </div>

      {/* Prototype disclaimer */}
      <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 flex items-start gap-3">
        <span className="text-2xl flex-shrink-0">⚠️</span>
        <div>
          <div className="font-bold text-amber-800 text-sm">Hackathon Prototype — Communication Simulation</div>
          <div className="text-xs text-amber-700 mt-1">
            All radio, LoRa mesh, and satellite panels on this page are <strong>simulated demonstrations</strong>. 
            No real wireless signals are transmitted. Offline messages are saved to your browser's localStorage only —  
            they do <strong>not</strong> reach the rescue centre until an internet connection is confirmed and synchronisation completes.
            Real deployment would require compatible hardware modules and integration gateways.
          </div>
        </div>
      </div>

      {/* ── Dashboard ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <CommStat icon="⏳" label="Pending Messages"   value={pendingMessages.length}  sub="Not yet transmitted"       color="orange" />
        <CommStat icon="✅" label="Delivered Messages" value={deliveredMessages.length} sub="Successfully synced"        color="green"  />
        <CommStat icon="📶" label="Active Relay Nodes" value={`${activeNodes}/${loraNodes.length}`} sub="LoRa mesh nodes" color="blue"   />
        <CommStat icon="📡" label="Connectivity"       value={online ? 'Online' : 'Offline'} sub={`Synced: ${fmtDate(lastSync)}`} color={online ? 'green' : 'blush'} />
      </div>

      {/* ── Sections ── */}
      <NetworkStatus online={online} lastSync={lastSync} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RadioPanel radioMessages={radioMessages || []} onSave={handleSaveRadio} />
        <SatellitePanel />
      </div>

      <LoRaMesh nodes={loraNodes} links={loraLinks} animatedPath={null} />

      <SmartRelayDemo />

      <OfflineMode
        pending={pendingMessages}
        delivered={deliveredMessages}
        online={online}
        onSync={handleSync}
        onDeliver={handleDeliver}
        onAdd={handleAddPending}
      />

    </div>
  )
}
