import React, { useState, useEffect } from 'react'
import { getAgentLog, getPlans, getRequests, resetToDefaults } from '../data/resqflowData'
import { runFullAgentWorkflow } from '../agents/agentEngine'
import AgentBadge, { agentMeta } from '../components/ui/AgentBadge'
import Modal from '../components/ui/Modal'
import EmergencyForm from '../components/EmergencyForm'

const AGENT_CARDS = [
  {
    id: 'WeatherAgent',
    icon: '🌦️',
    name: 'Weather Agent',
    desc: 'Analyses current weather, identifies flood risks, checks river levels and advises on operational constraints.',
    capabilities: ['Rainfall analysis','River level monitoring','Wind speed restrictions','Risk level assessment','Operational advisories'],
    color: 'border-blue-200 bg-blue-50',
    headerColor: 'bg-blue-600',
  },
  {
    id: 'SupplyAgent',
    icon: '📦',
    name: 'Supply Agent',
    desc: 'Checks inventory across all warehouses, calculates required quantities and flags low-stock items.',
    capabilities: ['Inventory scan','Quantity calculation','Warehouse routing','Low-stock warnings','Partial fulfilment detection'],
    color: 'border-orange-200 bg-orange-50',
    headerColor: 'bg-orange-500',
  },
  {
    id: 'VehicleAgent',
    icon: '🚤',
    name: 'Vehicle Agent',
    desc: 'Finds available standby vehicles, matches type to emergency category and ranks by capability score.',
    capabilities: ['Availability check','Type matching','Capacity assessment','Fuel verification','Alternative suggestions'],
    color: 'border-purple-200 bg-purple-50',
    headerColor: 'bg-purple-600',
  },
  {
    id: 'RouteAgent',
    icon: '🗺️',
    name: 'Route Agent',
    desc: 'Plans delivery routes, identifies blocked roads and recommends alternatives based on flood reports.',
    capabilities: ['Route database lookup','Blocked segment detection','Alternative path planning','Distance estimation','Safety notices'],
    color: 'border-green-200 bg-green-50',
    headerColor: 'bg-green-600',
  },
  {
    id: 'CoordinatorAgent',
    icon: '🤖',
    name: 'Coordinator Agent',
    desc: 'Receives outputs from all four agents, calculates priority score and generates a consolidated relief delivery plan.',
    capabilities: ['Multi-agent synthesis','Priority scoring','Dispatch decision','Step-by-step plan generation','Warning consolidation'],
    color: 'border-navy-200 bg-navy-50',
    headerColor: 'bg-navy-700',
  },
]

function LogEntry({ entry }) {
  const meta = agentMeta(entry.agent)
  const typeColor = {
    result:   'text-green-700',
    warn:     'text-orange-600',
    start:    'text-blue-600',
    complete: 'text-navy-700',
  }[entry.type] || 'text-gray-600'
  const typeBg = {
    result:   'bg-green-100 text-green-700',
    warn:     'bg-orange-100 text-orange-700',
    start:    'bg-blue-100 text-blue-700',
    complete: 'bg-navy-100 text-navy-700',
  }[entry.type] || 'bg-gray-100 text-gray-600'

  return (
    <div className="flex items-start gap-2.5 py-2 border-b border-gray-50 log-entry">
      <span className={`text-base flex-shrink-0 mt-0.5`}>{meta.icon}</span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap mb-0.5">
          <span className="font-semibold text-gray-800 text-xs">{entry.agent}</span>
          <span className={`text-xs px-1.5 py-0.5 rounded-full font-semibold ${typeBg}`}>{entry.type}</span>
        </div>
        <div className={`text-xs ${typeColor} leading-relaxed`}>{entry.message}</div>
        <div className="text-xs text-gray-400 mt-0.5 font-mono">{new Date(entry.timestamp).toLocaleTimeString()}</div>
      </div>
    </div>
  )
}

function PlanCard({ plan }) {
  const [expanded, setExpanded] = useState(false)
  const priorityStyle = {
    CRITICAL: 'bg-red-600 text-white',
    HIGH:     'bg-orange-500 text-white',
    MEDIUM:   'bg-yellow-500 text-white',
    LOW:      'bg-green-600 text-white',
  }[plan.priorityLevel] || 'bg-gray-500 text-white'

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-4">
      <div className="flex items-start justify-between mb-3 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <span className="font-mono font-bold text-navy-900 text-sm">{plan.id}</span>
          <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${priorityStyle}`}>{plan.priorityLevel}</span>
          <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${plan.status === 'ready' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
            {plan.status}
          </span>
        </div>
        <div className="text-xs text-gray-400 font-mono">{new Date(plan.createdAt).toLocaleString()}</div>
      </div>

      <div className="text-xs text-gray-700 bg-gray-50 rounded-xl p-3 leading-relaxed mb-3">
        {plan.summary}
      </div>

      {plan.vehicle && (
        <div className="flex items-center gap-2 text-xs mb-2 p-2 bg-blue-50 rounded-xl">
          <span>🚤</span>
          <span className="font-semibold text-blue-800">{plan.vehicle.name}</span>
          <span className="text-blue-600">· Fuel: {plan.vehicle.fuel}% · Cap: {plan.vehicle.capacity}</span>
        </div>
      )}
      {plan.route && (
        <div className="flex items-center gap-2 text-xs mb-2 p-2 bg-green-50 rounded-xl">
          <span>🗺️</span>
          <span className="font-semibold text-green-800">{plan.route.name}</span>
          <span className="text-green-600">· {plan.route.distance} · {plan.route.estimatedTime}</span>
        </div>
      )}

      <button onClick={() => setExpanded(e => !e)} className="text-xs text-navy-700 font-semibold hover:text-navy-900 transition-colors">
        {expanded ? '▲ Hide details' : '▼ Show full plan'}
      </button>

      {expanded && (
        <div className="mt-3 space-y-2 animate-fade-in">
          {plan.steps.length > 0 && (
            <div>
              <div className="text-xs font-bold text-gray-600 uppercase tracking-wide mb-1.5">Action Steps</div>
              {plan.steps.map((s, i) => (
                <div key={i} className="flex items-start gap-2 text-xs py-1">
                  <span className="w-5 h-5 bg-navy-700 text-white rounded-full flex items-center justify-center font-bold flex-shrink-0 text-xs">{i+1}</span>
                  <span className="text-gray-700">{s}</span>
                </div>
              ))}
            </div>
          )}
          {plan.warnings.length > 0 && (
            <div>
              <div className="text-xs font-bold text-orange-600 uppercase tracking-wide mb-1.5">Warnings ({plan.warnings.length})</div>
              {plan.warnings.map((w, i) => (
                <div key={i} className="text-xs text-orange-700 bg-orange-50 rounded-lg px-3 py-1.5 mb-1">{w}</div>
              ))}
            </div>
          )}
          {plan.supplyAllocation?.length > 0 && (
            <div>
              <div className="text-xs font-bold text-gray-600 uppercase tracking-wide mb-1.5">Supply Allocation ({plan.supplyAllocation.length} items)</div>
              <div className="grid grid-cols-2 gap-1">
                {plan.supplyAllocation.map(s => (
                  <div key={s.supplyId} className="text-xs bg-gray-50 rounded-lg px-2 py-1">
                    <span className="font-medium">{s.quantity} {s.unit}</span> {s.name}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function AgentsPage() {
  const [tick, setTick]         = useState(0)
  const [tab, setTab]           = useState('log') // log | plans | run
  const [running, setRunning]   = useState(false)
  const [progress, setProgress] = useState(null)
  const [selectedReq, setSelectedReq] = useState('')
  const [runResult, setRunResult]     = useState(null)
  const [reportOpen, setReportOpen]   = useState(false)

  const agentLog = getAgentLog()
  const plans    = getPlans()
  const requests = getRequests().filter(r => r.status !== 'resolved')

  async function runOnRequest() {
    if (!selectedReq) return
    const req = getRequests().find(r => r.id === selectedReq)
    if (!req) return
    setRunning(true)
    setRunResult(null)
    setProgress(null)
    setTab('log')
    const result = await runFullAgentWorkflow(req, prog => {
      setProgress(prog)
      setTick(n => n + 1)
    })
    setRunResult(result)
    setRunning(false)
    setTick(n => n + 1)
  }

  return (
    <div className="space-y-5">
      <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5 text-xs text-amber-800 font-medium">
        ⚠️ <strong>Simulated AI agents</strong> — Agents use deterministic rules on local data. No external AI API is called. Never treat outputs as live emergency intelligence.
      </div>

      {/* Agent cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {AGENT_CARDS.map(a => (
          <div key={a.id} className={`rounded-2xl border p-4 ${a.color} hover:-translate-y-0.5 transition-transform duration-200`}>
            <div className="text-3xl mb-2">{a.icon}</div>
            <div className="font-display font-bold text-gray-900 text-sm mb-1">{a.name}</div>
            <p className="text-xs text-gray-600 leading-relaxed mb-3">{a.desc}</p>
            <div className="space-y-1">
              {a.capabilities.map(c => (
                <div key={c} className="text-xs text-gray-600 flex items-center gap-1">
                  <span className="text-green-500">✓</span> {c}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Workflow diagram */}
      <div className="bg-gradient-to-r from-navy-900 to-navy-800 rounded-2xl p-5 text-white">
        <div className="font-display font-bold text-sm mb-4">🔄 Multi-Agent Workflow</div>
        <div className="overflow-x-auto pb-1">
          <div className="flex items-center gap-1 justify-start sm:justify-center min-w-max sm:min-w-0">
            {[
              { label:'Emergency\nSubmitted', icon:'🚨' },
              { label:'Weather\nAgent',       icon:'🌦️' },
              { label:'Supply\nAgent',        icon:'📦' },
              { label:'Vehicle\nAgent',       icon:'🚤' },
              { label:'Route\nAgent',         icon:'🗺️' },
              { label:'Coordinator\nAgent',   icon:'🤖' },
              { label:'Relief\nPlan',         icon:'📋' },
            ].map((step, i) => (
              <React.Fragment key={step.label}>
                <div className={`flex flex-col items-center text-center w-14
                  ${running && progress && i === progress.step ? 'scale-110' : ''} transition-transform duration-200`}>
                  <div className={`w-11 h-11 rounded-2xl flex items-center justify-center text-xl mb-1
                    ${running && progress && i === progress.step ? 'bg-blush-300 ring-2 ring-blush-100' :
                      running && progress && i < progress.step ? 'bg-green-500' : 'bg-white/15'}`}>
                    {running && progress && i < progress.step ? '✓' : step.icon}
                  </div>
                  <div className="text-xs font-medium text-blue-200 leading-tight whitespace-pre-line">{step.label}</div>
                </div>
                {i < 6 && <div className="text-blue-400 text-base flex-shrink-0 mx-0.5">→</div>}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* Run agents section */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5">
        <div className="font-display font-bold text-gray-900 text-sm mb-4">⚡ Run Agent Workflow</div>
        <div className="flex gap-3 flex-wrap items-end">
          <div className="flex-1 min-w-48">
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Select pending request</label>
            <select value={selectedReq} onChange={e => setSelectedReq(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-navy-700 bg-white">
              <option value="">Choose a request to process…</option>
              {requests.map(r => (
                <option key={r.id} value={r.id}>
                  {r.id} — {r.location} ({r.urgency}, {r.peopleAffected} people)
                </option>
              ))}
            </select>
          </div>
          <button
            onClick={runOnRequest}
            disabled={!selectedReq || running}
            className="bg-navy-700 hover:bg-navy-900 text-white font-semibold text-sm px-5 py-2.5 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {running ? <><span className="animate-spin">⟳</span> Running…</> : '🤖 Run All Agents'}
          </button>
          <button onClick={() => setReportOpen(true)}
            className="bg-red-600 hover:bg-red-700 text-white font-semibold text-sm px-5 py-2.5 rounded-xl transition-colors flex items-center gap-2">
            🚨 New Emergency
          </button>
          <button
            onClick={() => { resetToDefaults(); setTick(n => n+1) }}
            className="border border-gray-200 hover:bg-gray-50 text-gray-600 text-sm font-medium px-4 py-2.5 rounded-xl transition-colors"
            title="Reset all data to defaults"
          >
            🔄 Reset Data
          </button>
        </div>

        {running && (
          <div className="mt-4">
            <div className="text-xs text-gray-600 mb-2 font-medium">{progress?.label || 'Initialising…'}</div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-red-500 via-orange-500 to-green-500 rounded-full transition-all duration-500"
                style={{ width: `${progress ? Math.round(((progress.step + 1) / 6) * 100) : 5}%` }}
              />
            </div>
          </div>
        )}

        {runResult && !running && (
          <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-2xl animate-bounce-in">
            <div className="font-semibold text-green-800 text-sm mb-1">✅ Workflow Complete — Plan {runResult.plan.id}</div>
            <div className="text-xs text-green-700 leading-relaxed">{runResult.plan.summary}</div>
          </div>
        )}
      </div>

      {/* Tabs: log / plans */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-card overflow-hidden">
        <div className="flex border-b border-gray-100">
          {[
            { id:'log',   label:`🗒️ Activity Log (${agentLog.length})` },
            { id:'plans', label:`📋 Generated Plans (${plans.length})` },
          ].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex-1 py-3 text-sm font-semibold transition-colors
                ${tab === t.id ? 'bg-navy-50 text-navy-800 border-b-2 border-navy-700' : 'text-gray-500 hover:bg-gray-50'}`}>
              {t.label}
            </button>
          ))}
        </div>

        <div className="p-5">
          {tab === 'log' && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="text-xs font-semibold text-gray-500">Most recent activity first</div>
                <div className="text-xs text-amber-600 font-medium">⚠️ Simulated agent actions</div>
              </div>
              <div className="max-h-[500px] overflow-y-auto scrollbar-hide space-y-0">
                {agentLog.length === 0 ? (
                  <div className="text-center py-16">
                    <div className="text-5xl mb-3">🤖</div>
                    <div className="font-semibold text-gray-600">No agent activity yet</div>
                    <div className="text-sm text-gray-400 mt-1">Submit an emergency request or run agents above</div>
                  </div>
                ) : (
                  agentLog.map(entry => <LogEntry key={entry.id} entry={entry} />)
                )}
              </div>
            </div>
          )}

          {tab === 'plans' && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="text-xs font-semibold text-gray-500">{plans.length} plan{plans.length !== 1 ? 's' : ''} generated</div>
                <div className="text-xs text-amber-600 font-medium">⚠️ All plans are simulated</div>
              </div>
              <div className="space-y-3 max-h-[500px] overflow-y-auto scrollbar-hide">
                {plans.length === 0 ? (
                  <div className="text-center py-16">
                    <div className="text-5xl mb-3">📋</div>
                    <div className="font-semibold text-gray-600">No plans generated yet</div>
                    <div className="text-sm text-gray-400 mt-1">Run the agent workflow to generate a relief plan</div>
                  </div>
                ) : (
                  plans.map(p => <PlanCard key={p.id} plan={p} />)
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* New Emergency Modal */}
      <Modal open={reportOpen} onClose={() => setReportOpen(false)} title="🚨 New Emergency Request" maxWidth="max-w-3xl">
        <EmergencyForm
          showScenarios
          onSuccess={() => { setReportOpen(false); setTick(n => n+1) }}
          onCancel={() => setReportOpen(false)}
        />
      </Modal>
    </div>
  )
}
