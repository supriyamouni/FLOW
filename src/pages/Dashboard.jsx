import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { getRequests, getVehicles, getSupplies, getAgentLog, getPlans, alertTrendData, reliefCamps } from '../data/resqflowData'
import { timeAgo } from '../utils/helpers'
import Modal from '../components/ui/Modal'
import EmergencyForm from '../components/EmergencyForm'
import AgentBadge from '../components/ui/AgentBadge'

const PIE_COLORS = ['#dc2626','#1d4ed8','#6b7280']

function alertColor(r) {
  if (r.alertColor === 'red' || r.urgency === 'critical') return { bg: 'bg-red-50 border-red-200', badge: 'bg-red-100 text-red-700 border-red-200', dot: 'bg-red-500', icon: '🔴' }
  if (r.alertColor === 'orange' || r.urgency === 'high') return { bg: 'bg-orange-50 border-orange-200', badge: 'bg-orange-100 text-orange-700 border-orange-200', dot: 'bg-orange-500', icon: '🟠' }
  return { bg: 'bg-yellow-50 border-yellow-200', badge: 'bg-yellow-100 text-yellow-700 border-yellow-200', dot: 'bg-yellow-400', icon: '🟡' }
}

export default function Dashboard() {
  const navigate = useNavigate()
  const [reportOpen, setReportOpen] = useState(false)
  const [prefill, setPrefill] = useState(null)
  const [tick, setTick]       = useState(0)

  // Auto-refresh data display
  useEffect(() => {
    const t = setInterval(() => setTick(n => n + 1), 3000)
    return () => clearInterval(t)
  }, [])

  const requests = getRequests()
  const vehicles = getVehicles()
  const supplies = getSupplies()
  const agentLog = getAgentLog()
  const plans    = getPlans()

  const critical   = requests.filter(r => (r.urgency === 'critical' || r.alertColor === 'red') && r.status !== 'resolved')
  const pending    = requests.filter(r => r.status === 'pending')
  const deployed   = vehicles.filter(v => v.status === 'deployed')
  const standby    = vehicles.filter(v => v.status === 'standby')
  const lowSupply  = supplies.filter(s => s.available < s.lowThreshold)
  const totalAffected = requests.filter(r => r.status !== 'resolved').reduce((s,r) => s + (r.peopleAffected||0), 0)

  const vehiclePieData = [
    { name:'Deployed', value: deployed.length },
    { name:'Standby',  value: standby.length },
    { name:'Unavail',  value: vehicles.filter(v => v.status === 'maintenance').length },
  ]

  function openAlert(color) {
    const defaults = { red:{alertColor:'red',category:'medical',urgency:'critical'}, orange:{alertColor:'orange',category:'supplies',urgency:'high'}, yellow:{alertColor:'yellow',category:'evacuation',urgency:'medium'} }
    setPrefill(defaults[color])
    setReportOpen(true)
  }

  return (
    <div className="space-y-5">
      {/* Sample data notice */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5 flex items-center gap-2 text-xs text-amber-800 font-medium">
        ⚠️ <strong>Simulated data</strong> — All vehicle positions, weather readings, alerts and agent outputs are demonstration data only.
      </div>

      {/* Critical banner */}
      {critical.length > 0 && (
        <div className="bg-red-600 text-white rounded-2xl px-5 py-4 flex items-center justify-between gap-4 flex-wrap animate-fade-in">
          <div className="flex items-center gap-3">
            <span className="text-2xl animate-bounce">🚨</span>
            <div>
              <div className="font-bold">CRITICAL EMERGENCIES ACTIVE</div>
              <div className="text-red-100 text-sm">{critical.length} request{critical.length>1?'s':''} require immediate response</div>
            </div>
          </div>
          <button onClick={() => openAlert('red')} className="bg-white text-red-700 font-bold text-sm px-4 py-2 rounded-xl hover:bg-red-50 transition-colors">
            Report Critical →
          </button>
        </div>
      )}

      {/* TRI-COLOR ALERT BUTTONS */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5">
        <div className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4 flex items-center gap-2">
          <span className="w-2 h-2 bg-red-500 rounded-full animate-ping" /> Tri-Color Emergency Alert System
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <button onClick={() => openAlert('red')}
            className="alert-btn-red pulse-ring text-sm py-4"
            aria-label="Report Critical Emergency">
            <span className="text-3xl">🔴</span>
            <div className="font-bold">RED ALERT</div>
            <div className="text-xs opacity-85">Medical · Rescue · Critical</div>
          </button>
          <button onClick={() => openAlert('orange')}
            className="alert-btn-orange pulse-ring pulse-ring-orange text-sm py-4"
            aria-label="Report Supply Need">
            <span className="text-3xl">🟠</span>
            <div className="font-bold">ORANGE ALERT</div>
            <div className="text-xs opacity-85">Food · Water · Supplies</div>
          </button>
          <button onClick={() => openAlert('yellow')}
            className="alert-btn-yellow pulse-ring pulse-ring-yellow text-sm py-4"
            aria-label="Report Evacuation Need">
            <span className="text-3xl">🟡</span>
            <div className="font-bold">YELLOW ALERT</div>
            <div className="text-xs opacity-85">Evacuation · Relocation</div>
          </button>
          <button onClick={() => { setPrefill({ sosFlag: true, urgency: 'critical', alertColor: 'red' }); setReportOpen(true) }}
            className="sos-pulse bg-red-700 hover:bg-red-800 text-white font-bold rounded-2xl px-4 py-4 flex flex-col items-center gap-1.5 border-2 border-red-600 transition-colors"
            aria-label="SOS Emergency">
            <span className="text-3xl">🆘</span>
            <div className="font-bold">SOS</div>
            <div className="text-xs opacity-85">Life-threatening</div>
          </button>
        </div>
      </div>

      {/* STAT CARDS */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {[
          { icon:'🚨', label:'Critical',      value: critical.length,       color:'text-red-700',    bg:'bg-red-50',    ring:'ring-red-200' },
          { icon:'⏳', label:'Pending',       value: pending.length,        color:'text-orange-700', bg:'bg-orange-50', ring:'ring-orange-200' },
          { icon:'🚤', label:'Deployed',      value: deployed.length,       color:'text-blue-700',   bg:'bg-blue-50',   ring:'ring-blue-200' },
          { icon:'✅', label:'Standby Units', value: standby.length,        color:'text-green-700',  bg:'bg-green-50',  ring:'ring-green-200' },
          { icon:'📦', label:'Low Stock',     value: lowSupply.length,      color:'text-purple-700', bg:'bg-purple-50', ring:'ring-purple-200' },
          { icon:'👥', label:'People at Risk',value: totalAffected,         color:'text-navy-700',   bg:'bg-navy-50',   ring:'ring-navy-200' },
        ].map(s => (
          <div key={s.label} className={`${s.bg} ring-1 ${s.ring} rounded-2xl p-4 text-center`}>
            <div className="text-2xl mb-1">{s.icon}</div>
            <div className={`text-2xl font-bold font-display ${s.color}`}>{s.value}</div>
            <div className="text-xs font-semibold text-gray-500 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* CHARTS ROW */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Alert trends */}
        <div className="md:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-card p-5">
          <div className="font-semibold text-gray-900 font-display text-sm mb-4">📊 Alert Trends (7 days)</div>
          <div className="overflow-x-auto">
            <div style={{ minWidth: 280 }}>
              <ResponsiveContainer width="100%" height={160}>
            <BarChart data={alertTrendData} margin={{top:0,right:4,left:-20,bottom:0}}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="day" tick={{fontSize:10}} />
              <YAxis tick={{fontSize:10}} />
              <Tooltip contentStyle={{fontSize:12,borderRadius:8}} />
              <Bar dataKey="critical" fill="#dc2626" radius={[3,3,0,0]} name="Critical" />
              <Bar dataKey="warning"  fill="#f97316" radius={[3,3,0,0]} name="Warning" />
              <Bar dataKey="safe"     fill="#16a34a" radius={[3,3,0,0]} name="Safe" />
            </BarChart>
          </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Vehicle pie */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5">
          <div className="font-semibold text-gray-900 font-display text-sm mb-3">🚤 Fleet Status</div>
          <div className="flex items-center gap-2">
            <ResponsiveContainer width={90} height={90}>
              <PieChart>
                <Pie data={vehiclePieData} cx="50%" cy="50%" innerRadius={24} outerRadius={40} paddingAngle={3} dataKey="value">
                  {vehiclePieData.map((e,i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-1.5 flex-1">
              {vehiclePieData.map((d,i) => (
                <div key={d.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5">
                    <div className="w-2 h-2 rounded-full" style={{backgroundColor:PIE_COLORS[i]}} />
                    <span className="text-gray-600">{d.name}</span>
                  </div>
                  <span className="font-bold text-gray-900">{d.value}</span>
                </div>
              ))}
            </div>
          </div>
          <button onClick={() => navigate('/vehicles')} className="w-full mt-3 text-xs text-navy-700 font-semibold py-2 bg-navy-50 rounded-xl hover:bg-navy-100 transition-colors">
            Manage Fleet →
          </button>
        </div>
      </div>

      {/* RECENT REQUESTS + AGENT LOG */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Recent requests */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-gray-100 shadow-card p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="font-semibold text-gray-900 font-display text-sm">📋 Recent Emergency Requests</div>
            <div className="flex items-center gap-2">
              <button onClick={() => navigate('/resqtrack')} className="text-xs text-blush-700 font-semibold bg-blush-50 hover:bg-blush-100 px-3 py-1.5 rounded-lg transition-colors border border-blush-200">
                🔍 My Requests
              </button>
              <button onClick={() => navigate('/report')} className="text-xs text-navy-700 font-semibold bg-navy-50 hover:bg-navy-100 px-3 py-1.5 rounded-lg transition-colors">
                + New Request
              </button>
            </div>
          </div>
          <div className="space-y-2.5">
            {requests.slice(0,5).map(r => {
              const ac = alertColor(r)
              const statusBadge = r.status === 'resolved' ? 'bg-green-100 text-green-700' : r.status === 'in-progress' ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'
              return (
                <div key={r.id} className={`flex items-start gap-3 p-3 rounded-xl border ${ac.bg}`}>
                  <span className="text-xl mt-0.5 flex-shrink-0">{ac.icon}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <div>
                        <span className="font-mono text-xs text-gray-500">{r.id}</span>
                        <span className="ml-2 font-semibold text-gray-900 text-sm">{r.reportedBy}</span>
                      </div>
                      <div className="flex gap-1 flex-shrink-0 flex-wrap">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-semibold border ${ac.badge}`}>{r.urgency || r.alertColor}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${statusBadge}`}>{r.status}</span>
                      </div>
                    </div>
                    <div className="text-xs text-gray-500 mt-1">📍 {r.location} · 👥 {r.peopleAffected} · ⏱ {timeAgo(r.submittedAt)}</div>
                    <div className="text-xs text-gray-600 mt-1 leading-relaxed line-clamp-1">{r.description}</div>
                  </div>
                </div>
              )
            })}
          </div>
          {requests.length > 5 && (
            <button onClick={() => navigate('/resqtrack')} className="w-full mt-3 text-xs text-gray-500 py-2 hover:text-blush-600 transition-colors font-medium">
              View all {requests.length} requests + live tracking →
            </button>
          )}
        </div>

        {/* Agent activity log */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-card p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="font-semibold text-gray-900 font-display text-sm">🤖 Agent Activity Log</div>
            <button onClick={() => navigate('/agents')} className="text-xs text-navy-700 font-semibold bg-navy-50 hover:bg-navy-100 px-3 py-1.5 rounded-lg transition-colors">
              View Agents
            </button>
          </div>
          <div className="space-y-2 max-h-72 overflow-y-auto scrollbar-hide">
            {agentLog.length === 0 ? (
              <div className="text-center py-8">
                <div className="text-3xl mb-2">🤖</div>
                <div className="text-sm text-gray-500">No agent activity yet.</div>
                <div className="text-xs text-gray-400 mt-1">Submit an emergency to trigger agents.</div>
              </div>
            ) : (
              agentLog.slice(0,20).map(entry => {
                const typeColor = entry.type === 'result' ? 'text-green-600' : entry.type === 'warn' ? 'text-orange-600' : entry.type === 'start' ? 'text-blue-600' : 'text-gray-600'
                return (
                  <div key={entry.id} className="flex items-start gap-2 py-1.5 border-b border-gray-50 log-entry">
                    <AgentBadge agent={entry.agent} className="flex-shrink-0 text-xs" />
                    <div className="flex-1 min-w-0">
                      <div className={`text-xs font-medium ${typeColor} leading-snug`}>{entry.message}</div>
                      <div className="text-xs text-gray-400 mt-0.5 font-mono">{new Date(entry.timestamp).toLocaleTimeString()}</div>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>
      </div>

      {/* SUPPLIES OVERVIEW */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="font-semibold text-gray-900 font-display text-sm">📦 Supply Inventory Snapshot</div>
            <button onClick={() => navigate('/supplies')} className="text-xs text-navy-700 font-semibold bg-navy-50 hover:bg-navy-100 px-3 py-1.5 rounded-lg transition-colors">Manage →</button>
          </div>
          <div className="space-y-2.5">
            {supplies.slice(0,6).map(s => {
              const pct = Math.round((s.available/s.total)*100)
              const low = s.available < s.lowThreshold
              return (
                <div key={s.id}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-gray-700 flex items-center gap-1">
                      {low && <span className="text-orange-500">⚠️</span>}{s.name}
                    </span>
                    <span className={`font-bold ${low?'text-orange-600':'text-green-600'}`}>{s.available}/{s.total}</span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${low?'bg-orange-400':'bg-green-500'}`} style={{width:`${pct}%`}} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Relief camps + latest plan */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5">
          <div className="font-semibold text-gray-900 font-display text-sm mb-4">🏕️ Relief Camps & Latest Plan</div>
          <div className="space-y-2 mb-4">
            {reliefCamps.map(c => {
              const pct = Math.round((c.occupied/c.capacity)*100)
              return (
                <div key={c.id} className="flex items-center gap-3 text-xs">
                  <div className="flex-1">
                    <div className="flex justify-between mb-0.5">
                      <span className="font-semibold text-gray-800">{c.name}</span>
                      <span className="text-gray-500">{c.occupied}/{c.capacity}</span>
                    </div>
                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${pct > 85 ? 'bg-orange-400' : 'bg-green-500'}`} style={{width:`${pct}%`}} />
                    </div>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full font-semibold ${c.supplies === 'low' ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'}`}>
                    {c.supplies}
                  </span>
                </div>
              )
            })}
          </div>
          {plans.length > 0 && (
            <div className="bg-navy-50 border border-navy-100 rounded-xl p-3 text-xs">
              <div className="font-bold text-navy-700 mb-1">Latest AI Plan: {plans[0].id}</div>
              <div className="text-navy-800 leading-relaxed line-clamp-2">{plans[0].summary}</div>
              <button onClick={() => navigate('/agents')} className="mt-1.5 text-navy-600 font-semibold hover:text-navy-900 transition-colors">
                View full plan →
              </button>
            </div>
          )}
          {plans.length === 0 && (
            <div className="bg-gray-50 rounded-xl p-3 text-xs text-gray-500 text-center">
              No AI plans generated yet.<br/>Submit an emergency to run agents.
            </div>
          )}
        </div>
      </div>

      {/* Emergency Report Modal */}
      <Modal open={reportOpen} onClose={() => setReportOpen(false)} title="🚨 Emergency Report" maxWidth="max-w-3xl">
        <EmergencyForm
          prefill={prefill}
          showScenarios
          onSuccess={() => { setReportOpen(false); setTick(n=>n+1) }}
          onCancel={() => setReportOpen(false)}
        />
      </Modal>
    </div>
  )
}
