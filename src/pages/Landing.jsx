import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Modal from '../components/ui/Modal'
import EmergencyForm from '../components/EmergencyForm'

const features = [
  { icon: '🚨', title: 'Tri-Color Alert System', desc: 'RED · ORANGE · YELLOW priority classification with animated alerts', color: 'bg-red-50 border-red-100' },
  { icon: '🤖', title: 'Five AI Agents',         desc: 'Weather, Supply, Vehicle, Route & Coordinator agents working in sync', color: 'bg-blue-50 border-blue-100' },
  { icon: '📦', title: 'Supply Intelligence',    desc: 'Live inventory tracking with automatic low-stock warnings', color: 'bg-orange-50 border-orange-100' },
  { icon: '🚤', title: 'Vehicle Coordination',   desc: 'Fleet management with dynamic assignment and status tracking', color: 'bg-purple-50 border-purple-100' },
  { icon: '🗺️', title: 'Route Planning',         desc: 'Flood-aware routing with blocked road detection and alternatives', color: 'bg-green-50 border-green-100' },
  { icon: '🌦️', title: 'Weather Monitoring',     desc: 'Real-time risk assessment with river levels and forecast', color: 'bg-cyan-50 border-cyan-100' },
]

const stats = [
  { n: '5',    label: 'AI Agents',       icon: '🤖' },
  { n: '6',    label: 'Modules',         icon: '⚡' },
  { n: '100%', label: 'Works Offline',   icon: '📡' },
  { n: '3',    label: 'Demo Scenarios',  icon: '🎯' },
]

export default function Landing() {
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen]   = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [prefill, setPrefill]     = useState(null)

  function openAlert(color) {
    const defaults = {
      red:    { alertColor: 'red',    category: 'medical',    urgency: 'critical', disasterType: 'flood' },
      orange: { alertColor: 'orange', category: 'supplies',   urgency: 'high',     disasterType: 'flood' },
      yellow: { alertColor: 'yellow', category: 'evacuation', urgency: 'medium',   disasterType: 'flood' },
    }
    setPrefill(defaults[color])
    setModalOpen(true)
  }

  return (
    <div className="min-h-screen bg-white font-sans">
      {/* NAV */}
      <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-gradient-to-br from-red-600 to-navy-700 rounded-xl flex items-center justify-center shadow-sm">
              <span className="text-white font-bold text-sm">R</span>
            </div>
            <div>
              <span className="font-bold text-navy-900 font-display text-lg tracking-tight">ResQFlow</span>
              <span className="hidden sm:inline text-xs text-gray-400 ml-2">AI Emergency Response</span>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-600">
            <a href="#alerts" className="hover:text-navy-700 transition-colors">Alert System</a>
            <a href="#features" className="hover:text-navy-700 transition-colors">Features</a>
            <a href="#agents" className="hover:text-navy-700 transition-colors">AI Agents</a>
          </div>
          <div className="flex items-center gap-2">
            <button className="md:hidden p-2 rounded-xl text-gray-600 hover:bg-gray-100" onClick={() => setMenuOpen(o => !o)}>☰</button>
            <button
              onClick={() => navigate('/dashboard')}
              className="bg-navy-700 hover:bg-navy-900 text-white font-semibold text-sm px-4 py-2 rounded-xl transition-colors shadow-sm"
            >
              Open Dashboard →
            </button>
          </div>
        </div>
        {menuOpen && (
          <div className="md:hidden border-t border-gray-100 px-4 py-3 space-y-1 bg-white">
            {['#alerts','#features','#agents'].map(h => (
              <a key={h} href={h} className="block py-2 text-sm text-gray-700 hover:text-navy-700" onClick={() => setMenuOpen(false)}>
                {h.replace('#','').replace('-',' ').replace(/\b\w/g,c=>c.toUpperCase())}
              </a>
            ))}
          </div>
        )}
      </nav>

      {/* HERO */}
      <section className="relative bg-gradient-to-b from-slate-900 via-navy-900 to-navy-800 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-5" style={{
          backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.4) 1px, transparent 0)',
          backgroundSize: '28px 28px',
        }} />
        <div className="absolute top-0 right-0 w-96 h-96 bg-red-500 opacity-10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-blush-400 opacity-8 rounded-full blur-3xl translate-y-1/2 -translate-x-1/3" />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-20 md:py-28">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-500/20 border border-red-400/30 text-sm font-medium mb-8">
              <span className="w-2 h-2 bg-red-400 rounded-full animate-ping" />
              <span>AI-Powered Emergency Response System · Active</span>
            </div>
            <h1 className="font-display font-bold text-4xl sm:text-5xl md:text-6xl leading-tight mb-6 tracking-tight">
              ResQFlow<br/>
              <span className="bg-gradient-to-r from-red-400 via-orange-400 to-yellow-400 bg-clip-text text-transparent">
                Emergency Response
              </span>
            </h1>
            <p className="text-lg text-blue-100 leading-relaxed mb-10 max-w-2xl mx-auto">
              An AI-powered disaster coordination platform. Five specialised agents automatically analyse weather, allocate supplies, dispatch vehicles and plan routes — the moment an emergency is reported.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={() => navigate('/dashboard')}
                className="bg-red-600 hover:bg-red-700 text-white font-bold px-8 py-3.5 rounded-xl text-base transition-colors shadow-lg"
              >
                🚨 Launch Command Centre
              </button>
              <button
                onClick={() => openAlert('red')}
                className="bg-white/10 hover:bg-white/20 text-white border border-white/30 font-semibold px-8 py-3.5 rounded-xl text-base transition-colors"
              >
                📋 Report Emergency
              </button>
            </div>
            <div className="mt-14 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-xl mx-auto">
              {stats.map(s => (
                <div key={s.label} className="text-center bg-white/5 rounded-2xl py-4 border border-white/10">
                  <div className="text-2xl mb-1">{s.icon}</div>
                  <div className="text-2xl font-bold font-display text-white">{s.n}</div>
                  <div className="text-xs text-blue-200 mt-0.5">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 48" fill="none" preserveAspectRatio="none" className="w-full h-10">
            <path d="M0 48L60 40C120 32 240 16 360 12C480 8 600 16 720 20C840 24 960 24 1080 20C1200 16 1320 8 1380 4L1440 0V48H0Z" fill="#f8fafc"/>
          </svg>
        </div>
      </section>

      {/* TRI-COLOR ALERT SYSTEM */}
      <section id="alerts" className="py-16 bg-slate-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <div className="text-xs font-semibold text-red-600 uppercase tracking-widest mb-2">Signature Feature</div>
            <h2 className="font-display font-bold text-3xl text-gray-900 mb-3">Tri-Color Emergency Alert System</h2>
            <p className="text-gray-500 max-w-lg mx-auto">Click an alert level to immediately open the emergency reporting form pre-filled for that category.</p>
          </div>

          {/* SOS button */}
          <div className="flex justify-center mb-10">
            <button
              onClick={() => openAlert('red')}
              className="sos-pulse bg-red-600 hover:bg-red-700 text-white font-bold text-xl px-10 py-4 rounded-2xl flex items-center gap-3 transition-colors shadow-lg"
            >
              <span className="text-3xl">🆘</span>
              <div className="text-left">
                <div>SOS — Emergency Request</div>
                <div className="text-sm font-medium opacity-80">Click to submit urgent help request</div>
              </div>
            </button>
          </div>

          {/* Three alert buttons */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* RED */}
            <button
              onClick={() => openAlert('red')}
              className="alert-btn-red pulse-ring group"
              aria-label="Report Critical Emergency"
            >
              <span className="text-5xl mb-1">🔴</span>
              <div className="text-xl font-bold tracking-wide">RED ALERT</div>
              <div className="text-sm font-semibold opacity-90">CRITICAL EMERGENCY</div>
              <div className="mt-2 text-xs opacity-80 text-center leading-relaxed">
                Medical emergencies · Serious injuries<br/>Life-threatening situations · Rescue required
              </div>
              <div className="mt-3 bg-white/20 rounded-xl px-4 py-1.5 text-xs font-bold tracking-widest">
                TAP TO REPORT
              </div>
            </button>

            {/* ORANGE */}
            <button
              onClick={() => openAlert('orange')}
              className="alert-btn-orange pulse-ring pulse-ring-orange group"
              aria-label="Report Essential Supplies Need"
            >
              <span className="text-5xl mb-1">🟠</span>
              <div className="text-xl font-bold tracking-wide">ORANGE ALERT</div>
              <div className="text-sm font-semibold opacity-90">ESSENTIAL SUPPLIES</div>
              <div className="mt-2 text-xs opacity-80 text-center leading-relaxed">
                Food shortages · Drinking water<br/>Medicine · Essential supply requirements
              </div>
              <div className="mt-3 bg-white/20 rounded-xl px-4 py-1.5 text-xs font-bold tracking-widest">
                TAP TO REPORT
              </div>
            </button>

            {/* YELLOW */}
            <button
              onClick={() => openAlert('yellow')}
              className="alert-btn-yellow pulse-ring pulse-ring-yellow group"
              aria-label="Report Evacuation Need"
            >
              <span className="text-5xl mb-1">🟡</span>
              <div className="text-xl font-bold tracking-wide">YELLOW ALERT</div>
              <div className="text-sm font-semibold opacity-90">SAFE RELOCATION</div>
              <div className="mt-2 text-xs opacity-80 text-center leading-relaxed">
                Evacuation assistance · Transportation<br/>Safe relocation guidance required
              </div>
              <div className="mt-3 bg-white/20 rounded-xl px-4 py-1.5 text-xs font-bold tracking-widest">
                TAP TO REPORT
              </div>
            </button>
          </div>

          <div className="mt-6 text-center text-xs text-gray-400">
            All alerts are assessed for both category and urgency independently.<br/>
            Critical situations receive RED priority regardless of category.
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <div className="text-xs font-semibold text-navy-600 uppercase tracking-widest mb-2">Platform Modules</div>
            <h2 className="font-display font-bold text-3xl text-gray-900">Six Integrated Modules</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map(f => (
              <div key={f.title} className={`border rounded-2xl p-6 hover:-translate-y-1 hover:shadow-card-hover transition-all duration-200 ${f.color}`}>
                <div className="text-3xl mb-3">{f.icon}</div>
                <h3 className="font-display font-bold text-gray-900 text-base mb-2">{f.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI AGENTS */}
      <section id="agents" className="py-16 bg-gradient-to-br from-navy-950 to-navy-800 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <div className="text-xs font-semibold text-blush-300 uppercase tracking-widest mb-2">Multi-Agent System</div>
            <h2 className="font-display font-bold text-3xl mb-3">Five Specialised AI Agents</h2>
            <p className="text-blue-200 text-sm">Working autonomously the moment an emergency is reported</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { icon:'🌦️', name:'Weather Agent',     desc:'Analyses conditions, identifies risks and weather hazards' },
              { icon:'📦', name:'Supply Agent',      desc:'Checks inventory and allocates required resources' },
              { icon:'🚤', name:'Vehicle Agent',     desc:'Finds available units and recommends assignments' },
              { icon:'🗺️', name:'Route Agent',       desc:'Plans delivery routes and detects blocked roads' },
              { icon:'🤖', name:'Coordinator Agent', desc:'Combines all inputs into a consolidated relief plan' },
            ].map((a, i) => (
              <div key={a.name} className="bg-white/8 border border-white/15 rounded-2xl p-4 text-center hover:bg-white/12 transition-colors">
                <div className="text-3xl mb-2">{a.icon}</div>
                <div className="text-xs font-bold text-blush-300 mb-1">AGENT {i+1}</div>
                <div className="font-display font-semibold text-sm mb-2">{a.name}</div>
                <p className="text-xs text-blue-200 leading-relaxed">{a.desc}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 text-center">
            <button onClick={() => navigate('/agents')} className="bg-blush-300 hover:bg-blush-400 text-navy-900 font-bold px-8 py-3 rounded-xl transition-colors">
              🤖 See Agents in Action →
            </button>
          </div>
        </div>
      </section>

      {/* HACKATHON SCENARIOS */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <div className="text-xs font-semibold text-orange-600 uppercase tracking-widest mb-2">Demo Scenarios</div>
            <h2 className="font-display font-bold text-3xl text-gray-900">Three Hackathon Scenarios</h2>
          </div>
          <div className="space-y-4">
            {[
              { n:'01', color:'red',    icon:'🔴', title:'Flood Village — Medical Emergency',     desc:'A flood-affected village needs urgent medical assistance. Injured residents, no road access.' },
              { n:'02', color:'orange', icon:'🟠', title:'Shelter Camp — Food & Water Shortage', desc:'80 people sheltering in a community hall. Food and water critically low, running out in 12 hours.' },
              { n:'03', color:'yellow', icon:'🟡', title:'Coastal Village — Safe Evacuation',    desc:'Cyclone warning issued. 55 residents in a low-lying area need evacuation transport to safety.' },
            ].map(s => (
              <div key={s.n} className="flex items-start gap-4 p-5 bg-gray-50 rounded-2xl border border-gray-100 hover:border-gray-200 transition-colors">
                <div className="text-3xl flex-shrink-0">{s.icon}</div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold text-gray-400">SCENARIO {s.n}</span>
                  </div>
                  <h3 className="font-display font-bold text-gray-900 text-base">{s.title}</h3>
                  <p className="text-sm text-gray-600 mt-1 leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-8 text-center">
            <button onClick={() => navigate('/report')} className="bg-navy-700 hover:bg-navy-900 text-white font-bold px-8 py-3 rounded-xl transition-colors">
              Try Demo Scenarios →
            </button>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-14 bg-red-600 text-white">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <h2 className="font-display font-bold text-3xl mb-4">Ready to coordinate your response?</h2>
          <p className="text-red-100 mb-8 leading-relaxed">Launch the ResQFlow command centre to see all active emergencies, deploy AI agents and generate relief plans.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button onClick={() => navigate('/dashboard')} className="bg-white text-red-700 font-bold px-8 py-3.5 rounded-xl hover:bg-red-50 transition-colors shadow-lg">
              🚨 Launch Dashboard
            </button>
            <button onClick={() => navigate('/agents')} className="bg-red-700 hover:bg-red-800 text-white border border-red-500 font-bold px-8 py-3.5 rounded-xl transition-colors">
              🤖 View AI Agents
            </button>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-gray-900 text-gray-400 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-gradient-to-br from-red-600 to-navy-700 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xs">R</span>
            </div>
            <span className="text-sm font-semibold text-gray-300">ResQFlow</span>
            <span className="text-xs">— AI Emergency Response Platform</span>
          </div>
          <div className="text-xs text-center sm:text-right">
            Hackathon Prototype · December 2026<br/>
            <span className="text-amber-400">⚠️ All agent outputs and data are simulated — not live systems</span>
          </div>
        </div>
      </footer>

      {/* Emergency Form Modal */}
      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="🚨 Submit Emergency Request" maxWidth="max-w-3xl">
        <EmergencyForm
          prefill={prefill}
          onSuccess={() => { setModalOpen(false); navigate('/dashboard') }}
          onCancel={() => setModalOpen(false)}
        />
      </Modal>
    </div>
  )
}
