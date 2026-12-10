// ============================================================
// EmergencyForm — Tri-Color Emergency Alert Form
// Shared across RED (medical), ORANGE (supplies) and YELLOW
// (evacuation) alert flows.
//
// Multi-select: Immediate Needs, Hazards Present,
//               On-Scene Resources, Accessibility Issues
// Single-select: Alert Level, Category, Urgency, Disaster Type
// ============================================================

import React, { useState, useEffect } from 'react'
import { addRequest, newRequestId } from '../data/resqflowData'
import { runFullAgentWorkflow } from '../agents/agentEngine'

// ── Static option lists ──────────────────────────────────────
const DISASTER_TYPES = ['flood','cyclone','earthquake','landslide','fire','other']

const ALERT_COLORS = [
  {
    value:   'red',
    label:   'RED',
    sub:     'Critical / Medical',
    icon:    '🔴',
    ring:    'ring-red-500',
    border:  'border-red-500',
    bg:      'bg-red-600',
    bgLight: 'bg-red-50',
    text:    'text-red-700',
    badge:   'bg-red-100 text-red-800 border-red-300',
    submit:  'bg-red-600 hover:bg-red-700 focus:ring-red-300',
    check:   'accent-red-600',
    tick:    'bg-red-600 border-red-600',
    progress:'from-red-500 to-red-700',
    headerBg:'bg-red-600',
  },
  {
    value:   'orange',
    label:   'ORANGE',
    sub:     'Essential Supplies',
    icon:    '🟠',
    ring:    'ring-orange-500',
    border:  'border-orange-500',
    bg:      'bg-orange-500',
    bgLight: 'bg-orange-50',
    text:    'text-orange-700',
    badge:   'bg-orange-100 text-orange-800 border-orange-300',
    submit:  'bg-orange-500 hover:bg-orange-600 focus:ring-orange-300',
    check:   'accent-orange-500',
    tick:    'bg-orange-500 border-orange-500',
    progress:'from-orange-400 to-orange-600',
    headerBg:'bg-orange-500',
  },
  {
    value:   'yellow',
    label:   'YELLOW',
    sub:     'Safe Relocation',
    icon:    '🟡',
    ring:    'ring-yellow-500',
    border:  'border-yellow-500',
    bg:      'bg-yellow-500',
    bgLight: 'bg-yellow-50',
    text:    'text-yellow-700',
    badge:   'bg-yellow-100 text-yellow-800 border-yellow-300',
    submit:  'bg-yellow-500 hover:bg-yellow-600 focus:ring-yellow-300',
    check:   'accent-yellow-500',
    tick:    'bg-yellow-500 border-yellow-500',
    progress:'from-yellow-400 to-yellow-600',
    headerBg:'bg-yellow-500',
  },
]
const ALERT_MAP = Object.fromEntries(ALERT_COLORS.map(a => [a.value, a]))
const DEFAULT_THEME = ALERT_COLORS[0] // red while nothing selected

const CATEGORIES = [
  { value:'medical',    icon:'🏥', label:'Medical Emergency' },
  { value:'rescue',     icon:'🛟', label:'Rescue / Stranded' },
  { value:'supplies',   icon:'📦', label:'Food & Water Supplies' },
  { value:'evacuation', icon:'🏃', label:'Evacuation / Relocation' },
  { value:'shelter',    icon:'🏠', label:'Shelter Required' },
  { value:'other',      icon:'📋', label:'Other' },
]

const URGENCY_LEVELS = [
  { value:'critical', icon:'🔴', label:'Critical',  sub:'Immediate life threat'         },
  { value:'high',     icon:'🟠', label:'High',      sub:'Serious risk — respond ASAP'   },
  { value:'medium',   icon:'🟡', label:'Medium',    sub:'Important — respond soon'       },
  { value:'low',      icon:'🟢', label:'Low',       sub:'Non-urgent assistance needed'   },
]

// ── Multi-select option sets ─────────────────────────────────

/** Immediate Needs — multi-select (at least one required) */
const NEEDS_OPTIONS = [
  { value:'rescue',    icon:'🛟', label:'Rescue'       },
  { value:'medical',   icon:'💊', label:'Medical'      },
  { value:'food',      icon:'🍱', label:'Food'         },
  { value:'water',     icon:'💧', label:'Water'        },
  { value:'shelter',   icon:'🏠', label:'Shelter'      },
  { value:'transport', icon:'🚌', label:'Transport'    },
  { value:'clothing',  icon:'👕', label:'Clothing'     },
  { value:'medicine',  icon:'🏥', label:'Medicine'     },
  { value:'power',     icon:'🔋', label:'Power / Generator' },
  { value:'comms',     icon:'📡', label:'Communication Device' },
]

/** Hazards Present — multi-select (optional) */
const HAZARDS_OPTIONS = [
  { value:'rising_water',    icon:'🌊', label:'Rising / floodwater'     },
  { value:'structural',      icon:'🏚️', label:'Structural damage'       },
  { value:'landslide',       icon:'⛰️', label:'Landslide / debris'      },
  { value:'fire',            icon:'🔥', label:'Fire / smoke'            },
  { value:'downed_power',    icon:'⚡', label:'Downed power lines'      },
  { value:'road_blocked',    icon:'🚧', label:'Road blocked'            },
  { value:'gas_leak',        icon:'💨', label:'Gas / chemical leak'     },
  { value:'wildlife',        icon:'🐍', label:'Wildlife hazard'         },
  { value:'crowd',           icon:'👥', label:'Large / panicked crowd'  },
  { value:'no_road_access',  icon:'🛤️', label:'No road access'          },
]

/** On-Scene Resources — multi-select (optional) */
const RESOURCES_OPTIONS = [
  { value:'first_aid_kit',   icon:'🩺', label:'First-aid kit'           },
  { value:'boat',            icon:'⛵', label:'Boat / raft available'   },
  { value:'generator',       icon:'🔌', label:'Generator'               },
  { value:'food_stock',      icon:'🥫', label:'Food stock (< 24 h)'     },
  { value:'vehicle',         icon:'🚗', label:'Personal vehicle'        },
  { value:'radio',           icon:'📻', label:'Radio / walkie-talkie'   },
  { value:'rope',            icon:'🪢', label:'Rope / harness'          },
  { value:'shelter_space',   icon:'🏕️', label:'Temporary shelter space' },
  { value:'trained_person',  icon:'👷', label:'Trained volunteer present'},
  { value:'none',            icon:'❌', label:'None of the above'       },
]

/** Accessibility Issues — multi-select (optional) */
const ACCESS_OPTIONS = [
  { value:'no_road',         icon:'🚧', label:'No road access'          },
  { value:'bridge_damaged',  icon:'🌉', label:'Bridge damaged / out'    },
  { value:'flooded_path',    icon:'🌊', label:'Only approach is flooded' },
  { value:'night_ops',       icon:'🌙', label:'Night-time operations'   },
  { value:'aerial_only',     icon:'🚁', label:'Aerial access only'      },
  { value:'boat_only',       icon:'⛵', label:'Boat access only'        },
  { value:'elderly_disabled',icon:'♿', label:'Elderly / disabled persons'},
  { value:'infants',         icon:'👶', label:'Infants / young children' },
]

// ── Default form state ───────────────────────────────────────
const INIT = {
  reportedBy: '', contact: '', disasterType: 'flood',
  alertColor: '', category: '', location: '',
  description: '', peopleAffected: '', urgency: '',
  needs: [],
  hazards: [],
  resources: [],
  accessIssues: [],
  additionalNotes: '',
  sosFlag: false,
}

// ── Shared sub-components ────────────────────────────────────
function FieldErr({ msg }) {
  if (!msg) return null
  return (
    <p className="text-xs text-red-600 mt-1.5 flex items-center gap-1 font-medium">
      <span>⚠️</span> {msg}
    </p>
  )
}

/**
 * CheckboxGroup — renders a grid of pill-style checkbox options.
 * Each option has a visible checkbox + icon + label.
 * `selected` is a string array; `onChange(value)` toggles membership.
 */
function CheckboxGroup({ options, selected, onChange, theme, cols = 2 }) {
  const t = theme || DEFAULT_THEME
  // On screens narrower than ~400 px we always use 1 column; cols kicks in at sm:
  const gridStyle = { gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }
  return (
    <div className="grid gap-2 grid-cols-1 sm:grid-cols-2" style={window.innerWidth >= 640 ? gridStyle : undefined}>
      {options.map(opt => {
        const checked = selected.includes(opt.value)
        return (
          <label
            key={opt.value}
            className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border-2 cursor-pointer
              select-none transition-all duration-150 text-sm
              ${checked
                ? `${t.bgLight} ${t.border} font-semibold shadow-sm`
                : 'border-gray-200 bg-white hover:border-gray-300 text-gray-600'
              }`}
          >
            {/* Native checkbox — visually hidden, keeps accessibility */}
            <div className={`relative flex-shrink-0 w-4.5 h-4.5`} style={{ width: 18, height: 18 }}>
              <input
                type="checkbox"
                className="absolute opacity-0 w-full h-full cursor-pointer"
                checked={checked}
                onChange={() => onChange(opt.value)}
                aria-label={opt.label}
              />
              {/* Custom checkbox face */}
              <div className={`w-full h-full rounded-md border-2 flex items-center justify-center transition-all
                ${checked ? `${t.tick} border-transparent` : 'border-gray-300 bg-white'}`}>
                {checked && (
                  <svg viewBox="0 0 10 8" fill="none" className="w-2.5 h-2 text-white">
                    <path d="M1 4l3 3 5-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </div>
            </div>
            <span className="text-base flex-shrink-0 leading-none">{opt.icon}</span>
            <span className={`leading-tight ${checked ? t.text : 'text-gray-700'}`}>{opt.label}</span>
          </label>
        )
      })}
    </div>
  )
}

/**
 * SectionCard — a labelled card wrapping a form section,
 * tinted with the active alert colour.
 */
function SectionCard({ label, required, hint, children, theme, error }) {
  const t = theme || DEFAULT_THEME
  return (
    <div className={`rounded-2xl border-2 overflow-hidden transition-colors
      ${error ? 'border-red-400' : 'border-gray-100'}`}>
      <div className={`px-4 py-2.5 flex items-baseline gap-2 border-b border-current/10 ${t.bgLight}`}>
        <span className={`text-xs font-bold uppercase tracking-wider ${t.text}`}>{label}</span>
        {required && <span className={`text-xs font-bold ${t.text} opacity-70`}>*</span>}
        {hint && <span className="text-xs text-gray-400 ml-auto">{hint}</span>}
      </div>
      <div className="p-4 bg-white">
        {children}
        {error && <FieldErr msg={error} />}
      </div>
    </div>
  )
}

// ── Validation ───────────────────────────────────────────────
function validate(f) {
  const e = {}
  if (!f.reportedBy.trim())   e.reportedBy    = 'Your name is required.'
  if (!f.location.trim())     e.location      = 'Location is required.'
  if (!f.alertColor)          e.alertColor    = 'Select an alert level.'
  if (!f.category)            e.category      = 'Select an emergency category.'
  if (!f.urgency)             e.urgency       = 'Select an urgency level.'
  if (!f.description.trim())  e.description   = 'Describe the situation (min 15 chars).'
  else if (f.description.trim().length < 15)
                              e.description   = 'Provide more detail (min 15 characters).'
  if (!f.peopleAffected || isNaN(f.peopleAffected) || Number(f.peopleAffected) < 1)
                              e.peopleAffected= 'Enter number of people affected (min 1).'
  if (f.needs.length === 0)   e.needs         = 'Select at least one immediate need.'
  return e
}

// ════════════════════════════════════════════════════════════
// MAIN COMPONENT
// ════════════════════════════════════════════════════════════
export default function EmergencyForm({ prefill, onSuccess, onCancel, showScenarios = false }) {
  const [form, setForm]         = useState({ ...INIT, ...prefill })
  const [errors, setErrors]     = useState({})
  const [step, setStep]         = useState('form')   // form | running | done
  const [progress, setProgress] = useState(null)
  const [plan, setPlan]         = useState(null)
  const [submittedId, setSubmittedId] = useState('')

  // Active colour theme derived from selected alertColor
  const theme = form.alertColor ? (ALERT_MAP[form.alertColor] || DEFAULT_THEME) : DEFAULT_THEME

  useEffect(() => {
    if (prefill) {
      setForm(f => ({
        ...INIT,
        ...prefill,
        ...Object.fromEntries(
          Object.entries(f).filter(([, v]) =>
            v !== '' && v !== false && !(Array.isArray(v) && v.length === 0)
          )
        ),
      }))
    }
  }, [prefill])

  // ── Field helpers ────────────────────────────────────────
  function set(field) {
    return e => {
      setForm(f => ({ ...f, [field]: e.target.value }))
      setErrors(er => ({ ...er, [field]: undefined }))
    }
  }
  function setSingle(field, value) {
    setForm(f => ({ ...f, [field]: value }))
    setErrors(er => ({ ...er, [field]: undefined }))
  }
  function toggleMulti(field, value) {
    setForm(f => ({
      ...f,
      [field]: f[field].includes(value)
        ? f[field].filter(v => v !== value)
        : [...f[field], value],
    }))
    setErrors(er => ({ ...er, [field]: undefined }))
  }

  // ── Submit ───────────────────────────────────────────────
  async function handleSubmit(e) {
    e.preventDefault()
    const errs = validate(form)
    if (Object.keys(errs).length > 0) {
      setErrors(errs)
      // Scroll to first error
      document.querySelector('[data-form-top]')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      return
    }

    const id  = newRequestId()
    const req = {
      ...form,
      id,
      peopleAffected: Number(form.peopleAffected),
      submittedAt:    new Date().toISOString(),
      status:         'pending',
      assignedVehicle: null,
      agentPlanId:    null,
      // Multi-select fields explicitly included
      needs:          form.needs,
      hazards:        form.hazards,
      resources:      form.resources,
      accessIssues:   form.accessIssues,
    }

    addRequest(req)
    setSubmittedId(id)
    setStep('running')

    try {
      const result = await runFullAgentWorkflow(req, prog => setProgress(prog))
      setPlan(result.plan)
    } catch (_) {
      // agent errors are non-fatal
    }
    setStep('done')
  }

  // ── Running screen ───────────────────────────────────────
  if (step === 'running') {
    const total = 6
    const pct   = progress ? Math.round(((progress.step + 1) / total) * 100) : 10
    const steps = [
      { label: 'Emergency Received' },
      { label: 'Weather Agent',     agent: 'WeatherAgent'     },
      { label: 'Supply Agent',      agent: 'SupplyAgent'      },
      { label: 'Vehicle Agent',     agent: 'VehicleAgent'     },
      { label: 'Route Agent',       agent: 'RouteAgent'       },
      { label: 'Coordinator Agent', agent: 'CoordinatorAgent' },
    ]
    return (
      <div className="p-8 text-center animate-fade-in">
        <div className="text-5xl mb-4 animate-bounce">🤖</div>
        <h3 className="font-display font-bold text-xl text-gray-900 mb-2">AI Agents Processing…</h3>
        <p className="text-gray-500 text-sm mb-6">{progress?.label || 'Initialising agent workflow…'}</p>
        <div className="max-w-sm mx-auto mb-6">
          <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
            <div
              className={`h-full bg-gradient-to-r ${theme.progress} rounded-full transition-all duration-500`}
              style={{ width: `${pct}%` }}
            />
          </div>
          <div className="text-xs text-gray-400 mt-1 text-right">{pct}%</div>
        </div>
        <div className="space-y-1.5 max-w-xs mx-auto text-left">
          {steps.map((s, i) => {
            const done   = progress && i < progress.step
            const active = progress && i === progress.step
            return (
              <div key={i} className={`flex items-center gap-2 text-xs py-1 px-3 rounded-lg transition-all
                ${done ? 'bg-green-50 text-green-700' : active ? `${theme.bgLight} ${theme.text} font-semibold` : 'text-gray-400'}`}>
                <span>{done ? '✓' : active ? '⟳' : '○'}</span>
                <span>{s.label}</span>
              </div>
            )
          })}
        </div>
        {/* Show submitted multi-select summary */}
        <div className="mt-6 max-w-xs mx-auto text-left bg-gray-50 rounded-xl p-3 text-xs text-gray-500 space-y-0.5">
          <div className="font-semibold text-gray-700 mb-1">Submitted to Coordinator Agent</div>
          <div>🆘 Needs: <span className="text-gray-800 font-medium">{form.needs.join(', ') || '—'}</span></div>
          {form.hazards.length > 0    && <div>⚠️ Hazards: <span className="text-gray-800 font-medium">{form.hazards.join(', ')}</span></div>}
          {form.resources.length > 0  && <div>🛠 Resources: <span className="text-gray-800 font-medium">{form.resources.join(', ')}</span></div>}
          {form.accessIssues.length > 0 && <div>🚧 Access: <span className="text-gray-800 font-medium">{form.accessIssues.join(', ')}</span></div>}
        </div>
      </div>
    )
  }

  // ── Done screen ──────────────────────────────────────────
  if (step === 'done') {
    return (
      <div className="p-6 animate-fade-in">
        <div className="text-center mb-6">
          <div className={`w-16 h-16 ${theme.bgLight} rounded-full flex items-center justify-center mx-auto mb-3 text-4xl`}>✅</div>
          <h3 className="font-display font-bold text-xl text-gray-900 mb-1">Report Submitted &amp; Plan Generated</h3>
          <p className="text-gray-500 text-sm">Your emergency has been registered and AI agents have created a response plan.</p>
        </div>

        {/* Request ID */}
        <div className={`${theme.bgLight} border ${theme.border} rounded-2xl p-4 mb-4 text-center`}>
          <div className={`text-xs font-semibold mb-1 ${theme.text}`}>REQUEST ID</div>
          <div className="font-mono font-bold text-2xl text-gray-900">{submittedId}</div>
        </div>

        {/* Multi-select summary */}
        <div className="bg-gray-50 rounded-2xl border border-gray-100 p-4 mb-4 space-y-1.5 text-xs">
          <div className="font-semibold text-gray-700 mb-2">Selections sent to Coordinator Agent</div>
          <div className="flex flex-wrap gap-1.5">
            {form.needs.map(v => (
              <span key={v} className={`px-2 py-0.5 rounded-full border font-medium ${theme.badge}`}>🆘 {v}</span>
            ))}
          </div>
          {form.hazards.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-1">
              {form.hazards.map(v => (
                <span key={v} className="px-2 py-0.5 rounded-full border font-medium bg-orange-50 text-orange-700 border-orange-200">⚠️ {v.replace(/_/g,' ')}</span>
              ))}
            </div>
          )}
          {form.resources.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-1">
              {form.resources.map(v => (
                <span key={v} className="px-2 py-0.5 rounded-full border font-medium bg-blue-50 text-blue-700 border-blue-200">🛠 {v.replace(/_/g,' ')}</span>
              ))}
            </div>
          )}
          {form.accessIssues.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-1">
              {form.accessIssues.map(v => (
                <span key={v} className="px-2 py-0.5 rounded-full border font-medium bg-gray-100 text-gray-700 border-gray-200">🚧 {v.replace(/_/g,' ')}</span>
              ))}
            </div>
          )}
        </div>

        {/* AI Plan summary */}
        {plan && (
          <div className="space-y-3 mb-6">
            <div className={`p-3 rounded-xl border font-semibold text-sm flex items-center gap-2
              ${plan.priorityLevel === 'CRITICAL' ? 'bg-red-50 border-red-200 text-red-800'
              : plan.priorityLevel === 'HIGH'     ? 'bg-orange-50 border-orange-200 text-orange-800'
              : 'bg-blue-50 border-blue-200 text-blue-800'}`}>
              <span className="text-lg">📋</span>
              Plan {plan.id} · Priority: {plan.priorityLevel} · {plan.steps.length} action steps
            </div>
            <div className="text-xs text-gray-700 bg-gray-50 rounded-xl p-3 leading-relaxed">{plan.summary}</div>
            {plan.warnings.length > 0 && (
              <div className="space-y-1">
                {plan.warnings.slice(0, 3).map((w, i) => (
                  <div key={i} className="text-xs text-orange-700 bg-orange-50 rounded-lg px-3 py-1.5">{w}</div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="flex gap-3 justify-center flex-wrap">
          <button
            onClick={onSuccess}
            className={`${theme.submit} text-white font-bold px-6 py-2.5 rounded-xl transition-colors text-sm shadow-sm focus:outline-none focus:ring-4`}
          >
            View Dashboard →
          </button>
          {onCancel && (
            <button
              onClick={onCancel}
              className="border border-gray-200 hover:bg-gray-50 text-gray-700 font-semibold px-6 py-2.5 rounded-xl transition-colors text-sm"
            >
              Close
            </button>
          )}
        </div>
      </div>
    )
  }

  // ════════════════════════════════════════════════════════
  // FORM
  // ════════════════════════════════════════════════════════
  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4" data-form-top>

      {/* ── Colour-coded form header stripe ── */}
      {form.alertColor && (
        <div className={`${theme.headerBg} text-white rounded-2xl px-5 py-3 flex items-center gap-3 animate-fade-in`}>
          <span className="text-2xl">{theme.icon}</span>
          <div>
            <div className="font-bold font-display text-base tracking-wide">{theme.label} ALERT</div>
            <div className="text-xs opacity-80">{theme.sub}</div>
          </div>
          {form.sosFlag && (
            <span className="ml-auto bg-white/20 border border-white/40 text-white text-xs font-bold px-3 py-1 rounded-full animate-pulse">
              🆘 SOS ACTIVE
            </span>
          )}
        </div>
      )}

      {/* ── Demo scenarios ── */}
      {showScenarios && (
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4">
          <div className="text-xs font-bold text-blue-700 uppercase tracking-wide mb-2">🎯 Demo Scenarios</div>
          <div className="flex gap-2 flex-wrap">
            {[
              {
                label: 'Scenario 1 — Medical',
                prefill: {
                  alertColor: 'red', category: 'medical', urgency: 'critical',
                  disasterType: 'flood', location: 'Flood Village Alpha, Sector 12',
                  description: 'Village cut off by floodwater. 3 people with serious injuries. No medical access available.',
                  peopleAffected: '45', needs: ['rescue','medical'],
                  hazards: ['rising_water','no_road_access'], resources: ['first_aid_kit'],
                  accessIssues: ['flooded_path','aerial_only'], reportedBy: 'Demo User',
                },
              },
              {
                label: 'Scenario 2 — Supplies',
                prefill: {
                  alertColor: 'orange', category: 'supplies', urgency: 'high',
                  disasterType: 'flood', location: 'Relief Shelter Bravo, Zone 4',
                  description: 'Community of 80 people sheltering. Food and water critically low, running out within 12 hours.',
                  peopleAffected: '80', needs: ['food','water','medicine'],
                  hazards: ['road_blocked'], resources: ['shelter_space'],
                  accessIssues: ['elderly_disabled','infants'], reportedBy: 'Demo User',
                },
              },
              {
                label: 'Scenario 3 — Evacuation',
                prefill: {
                  alertColor: 'yellow', category: 'evacuation', urgency: 'medium',
                  disasterType: 'cyclone', location: 'Coastal Village Gamma, Beach Road',
                  description: 'Cyclone warning issued. 55 residents in low-lying coastal area requesting evacuation transport.',
                  peopleAffected: '55', needs: ['transport','shelter'],
                  hazards: ['structural','crowd'], resources: ['vehicle'],
                  accessIssues: ['night_ops','infants'], reportedBy: 'Demo User',
                },
              },
            ].map(s => (
              <button
                key={s.label} type="button"
                onClick={() => { setForm({ ...INIT, ...s.prefill }); setErrors({}) }}
                className="text-xs bg-blue-100 hover:bg-blue-200 text-blue-800 font-semibold px-3 py-1.5 rounded-lg transition-colors"
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── SOS ── */}
      <label className={`flex items-center gap-3 p-3.5 rounded-2xl cursor-pointer select-none transition-all border-2
        ${form.sosFlag ? 'bg-red-50 border-red-500 shadow-sm' : 'bg-red-50 border-red-200 hover:border-red-400'}`}>
        <div style={{ width: 20, height: 20, position: 'relative', flexShrink: 0 }}>
          <input
            type="checkbox"
            className="absolute opacity-0 w-full h-full cursor-pointer"
            checked={form.sosFlag}
            onChange={e => setForm(f => ({ ...f, sosFlag: e.target.checked }))}
          />
          <div className={`w-full h-full rounded border-2 flex items-center justify-center transition-all
            ${form.sosFlag ? 'bg-red-600 border-red-600' : 'bg-white border-red-400'}`}>
            {form.sosFlag && (
              <svg viewBox="0 0 10 8" fill="none" className="w-2.5 h-2 text-white">
                <path d="M1 4l3 3 5-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </div>
        </div>
        <div className="flex-1">
          <div className="font-bold text-red-800 text-sm">🆘 SOS — Life-Threatening Emergency</div>
          <div className="text-xs text-red-600">Check this if there is immediate danger to life</div>
        </div>
      </label>

      {/* ════════════════════════════════════════════════════
          SINGLE-SELECTION SECTIONS
      ════════════════════════════════════════════════════ */}

      {/* ── Alert Level (single) ── */}
      <SectionCard label="Alert Level" required theme={theme} error={errors.alertColor}>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {ALERT_COLORS.map(c => {
            const active = form.alertColor === c.value
            return (
              <button
                key={c.value} type="button"
                onClick={() => setSingle('alertColor', c.value)}
                aria-pressed={active}
                className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border-2 font-semibold text-sm transition-all text-left
                  ${active
                    ? `${c.bg} text-white ${c.border} ring-2 ${c.ring} shadow-md`
                    : 'border-gray-200 text-gray-600 bg-white hover:border-gray-300'}`}
              >
                <span className="text-lg">{c.icon}</span>
                <div className="flex-1">
                  <div className="font-bold">{c.label}</div>
                  <div className={`text-xs ${active ? 'opacity-80' : 'text-gray-400'}`}>{c.sub}</div>
                </div>
                {active && (
                  <svg viewBox="0 0 10 8" fill="none" className="w-3 h-2.5 text-white flex-shrink-0">
                    <path d="M1 4l3 3 5-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
            )
          })}
        </div>
      </SectionCard>

      {/* ── Emergency Category (single) ── */}
      <SectionCard label="Emergency Category" required theme={theme} error={errors.category}>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {CATEGORIES.map(c => {
            const active = form.category === c.value
            return (
              <button
                key={c.value} type="button"
                onClick={() => setSingle('category', c.value)}
                aria-pressed={active}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border-2 font-medium text-sm transition-all text-left
                  ${active
                    ? `${theme.bgLight} ${theme.border} ${theme.text} font-semibold shadow-sm`
                    : 'border-gray-200 hover:border-gray-300 text-gray-600 bg-white'}`}
              >
                <span className="text-base">{c.icon}</span>
                <span className="leading-tight">{c.label}</span>
                {active && (
                  <svg viewBox="0 0 10 8" fill="none" className={`w-2.5 h-2 ml-auto flex-shrink-0 ${theme.text}`}>
                    <path d="M1 4l3 3 5-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
            )
          })}
        </div>
      </SectionCard>

      {/* ── Urgency (single) ── */}
      <SectionCard label="Urgency Level" required theme={theme} error={errors.urgency}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {URGENCY_LEVELS.map(u => {
            const active = form.urgency === u.value
            const colors = {
              critical: { sel: 'bg-red-50 border-red-500 text-red-800',    unsel: 'hover:border-red-200'    },
              high:     { sel: 'bg-orange-50 border-orange-500 text-orange-800', unsel: 'hover:border-orange-200' },
              medium:   { sel: 'bg-yellow-50 border-yellow-500 text-yellow-800', unsel: 'hover:border-yellow-200' },
              low:      { sel: 'bg-green-50 border-green-500 text-green-800',  unsel: 'hover:border-green-200'  },
            }
            return (
              <button
                key={u.value} type="button"
                onClick={() => setSingle('urgency', u.value)}
                aria-pressed={active}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl border-2 text-left transition-all
                  ${active ? colors[u.value].sel + ' shadow-sm font-semibold' : 'border-gray-200 bg-white ' + colors[u.value].unsel + ' text-gray-600'}`}
              >
                <span className="text-xl">{u.icon}</span>
                <div className="flex-1">
                  <div className="font-semibold text-sm">{u.label}</div>
                  <div className={`text-xs ${active ? 'opacity-70' : 'text-gray-400'}`}>{u.sub}</div>
                </div>
                {active && (
                  <svg viewBox="0 0 10 8" fill="none" className="w-3 h-2.5 flex-shrink-0 opacity-80">
                    <path d="M1 4l3 3 5-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
            )
          })}
        </div>
      </SectionCard>

      {/* ════════════════════════════════════════════════════
          TEXT / NUMBER FIELDS
      ════════════════════════════════════════════════════ */}

      {/* ── Reporter + contact ── */}
      <SectionCard label="Reporter Details" required theme={theme}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Your Name *</label>
            <input
              value={form.reportedBy} onChange={set('reportedBy')}
              placeholder="Full name"
              className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 ${theme.ring}
                ${errors.reportedBy ? 'border-red-400 bg-red-50' : 'border-gray-200'}`}
            />
            <FieldErr msg={errors.reportedBy} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Contact Number</label>
            <input
              value={form.contact} onChange={set('contact')}
              placeholder="+91 00000 00000"
              className={`w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 ${theme.ring}`}
            />
          </div>
        </div>
      </SectionCard>

      {/* ── Disaster type + people ── */}
      <SectionCard label="Incident Details" required theme={theme}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Disaster Type</label>
            <select
              value={form.disasterType} onChange={set('disasterType')}
              className={`w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 ${theme.ring} bg-white capitalize`}
            >
              {DISASTER_TYPES.map(t => (
                <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">People Affected *</label>
            <input
              type="number" min="1"
              value={form.peopleAffected} onChange={set('peopleAffected')}
              placeholder="e.g. 25"
              className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 ${theme.ring}
                ${errors.peopleAffected ? 'border-red-400 bg-red-50' : 'border-gray-200'}`}
            />
            <FieldErr msg={errors.peopleAffected} />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Location / Address *</label>
            <input
              value={form.location} onChange={set('location')}
              placeholder="Street, area, landmark, sector…"
              className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 ${theme.ring}
                ${errors.location ? 'border-red-400 bg-red-50' : 'border-gray-200'}`}
            />
            <FieldErr msg={errors.location} />
          </div>
        </div>
      </SectionCard>

      {/* ════════════════════════════════════════════════════
          MULTI-SELECTION SECTIONS
      ════════════════════════════════════════════════════ */}

      {/* ── Immediate Needs (multi, required) ── */}
      <SectionCard
        label="Immediate Needs"
        required
        hint="Select all that apply"
        theme={theme}
        error={errors.needs}
      >
        <CheckboxGroup
          options={NEEDS_OPTIONS}
          selected={form.needs}
          onChange={v => toggleMulti('needs', v)}
          theme={theme}
          cols={2}
        />
      </SectionCard>

      {/* ── Hazards Present (multi, optional) ── */}
      <SectionCard
        label="Hazards Present"
        hint="Select all that apply — optional"
        theme={theme}
      >
        <CheckboxGroup
          options={HAZARDS_OPTIONS}
          selected={form.hazards}
          onChange={v => toggleMulti('hazards', v)}
          theme={theme}
          cols={2}
        />
      </SectionCard>

      {/* ── On-Scene Resources (multi, optional) ── */}
      <SectionCard
        label="Resources Available On-Scene"
        hint="Helps agents plan — optional"
        theme={theme}
      >
        <CheckboxGroup
          options={RESOURCES_OPTIONS}
          selected={form.resources}
          onChange={v => toggleMulti('resources', v)}
          theme={theme}
          cols={2}
        />
      </SectionCard>

      {/* ── Accessibility Issues (multi, optional) ── */}
      <SectionCard
        label="Accessibility &amp; Special Circumstances"
        hint="Optional"
        theme={theme}
      >
        <CheckboxGroup
          options={ACCESS_OPTIONS}
          selected={form.accessIssues}
          onChange={v => toggleMulti('accessIssues', v)}
          theme={theme}
          cols={2}
        />
      </SectionCard>

      {/* ── Description (text, required) ── */}
      <SectionCard label="Situation Description" required theme={theme} error={errors.description}>
        <textarea
          rows={4} value={form.description} onChange={set('description')}
          placeholder="Describe the emergency in detail — water levels, injuries, structural damage, accessibility…"
          className={`w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 ${theme.ring} resize-none leading-relaxed
            ${errors.description ? 'border-red-400 bg-red-50' : 'border-gray-200'}`}
        />
        <div className="flex justify-end mt-1">
          <span className={`text-xs ${form.description.length < 15 ? 'text-gray-400' : 'text-green-600 font-medium'}`}>
            {form.description.length} chars
          </span>
        </div>
      </SectionCard>

      {/* ── Additional notes (optional) ── */}
      <SectionCard label="Additional Notes" hint="Optional" theme={theme}>
        <textarea
          rows={2} value={form.additionalNotes} onChange={set('additionalNotes')}
          placeholder="Access restrictions, special equipment, nearest landmark…"
          className={`w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 ${theme.ring} resize-none`}
        />
      </SectionCard>

      {/* ── Live preview ── */}
      {(form.alertColor || form.category || form.urgency || form.needs.length > 0) && (
        <div className={`${theme.bgLight} border ${theme.border} rounded-2xl p-4 text-xs space-y-1 animate-fade-in`}>
          <div className={`font-bold mb-1.5 ${theme.text}`}>📋 Report Preview</div>
          {form.alertColor       && <div>🎨 Alert: <span className="font-semibold">{form.alertColor.toUpperCase()}</span></div>}
          {form.category         && <div>📋 Category: <span className="font-semibold">{form.category}</span></div>}
          {form.urgency          && <div>⚡ Urgency: <span className="font-semibold">{form.urgency}</span></div>}
          {form.location         && <div>📍 {form.location}</div>}
          {form.peopleAffected   && <div>👥 {form.peopleAffected} people</div>}
          {form.needs.length > 0 && (
            <div>🆘 Needs: <span className="font-semibold">{form.needs.join(' · ')}</span></div>
          )}
          {form.hazards.length > 0 && (
            <div>⚠️ Hazards: <span className="font-semibold">{form.hazards.map(v=>v.replace(/_/g,' ')).join(' · ')}</span></div>
          )}
          {form.resources.length > 0 && (
            <div>🛠 On-scene: <span className="font-semibold">{form.resources.map(v=>v.replace(/_/g,' ')).join(' · ')}</span></div>
          )}
          {form.accessIssues.length > 0 && (
            <div>🚧 Access issues: <span className="font-semibold">{form.accessIssues.map(v=>v.replace(/_/g,' ')).join(' · ')}</span></div>
          )}
        </div>
      )}

      {/* ── Actions ── */}
      <div className="flex gap-3 justify-end flex-wrap pt-2 border-t border-gray-100">
        {onCancel && (
          <button
            type="button" onClick={onCancel}
            className="border border-gray-200 hover:bg-gray-50 text-gray-700 font-semibold px-5 py-2.5 rounded-xl transition-colors text-sm"
          >
            Cancel
          </button>
        )}
        <button
          type="button"
          onClick={() => { setForm({ ...INIT, ...prefill }); setErrors({}) }}
          className="border border-gray-200 hover:bg-gray-50 text-gray-600 font-semibold px-5 py-2.5 rounded-xl transition-colors text-sm"
        >
          Clear
        </button>
        <button
          type="submit"
          className={`${theme.submit} text-white font-bold px-6 py-2.5 rounded-xl transition-colors text-sm shadow-sm flex items-center gap-2 focus:outline-none focus:ring-4`}
        >
          <span>{theme.icon}</span>
          Submit &amp; Run AI Agents
        </button>
      </div>
    </form>
  )
}
