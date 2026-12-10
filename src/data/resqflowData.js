// ============================================================
// ResQFlow — Application Data Store
// ⚠️ ALL DATA IS SIMULATED — Not connected to any live system
// ============================================================

// ── Storage helpers ──────────────────────────────────────────
const KEYS = {
  requests: 'resqflow_requests',
  supplies:  'resqflow_supplies',
  vehicles:  'resqflow_vehicles',
  agentLog:  'resqflow_agentlog',
  plans:     'resqflow_plans',
}

function load(key, fallback) {
  try {
    const v = localStorage.getItem(key)
    return v ? JSON.parse(v) : fallback
  } catch { return fallback }
}
function save(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)) } catch {}
}

// ── Seed data ─────────────────────────────────────────────────
const SEED_REQUESTS = [
  {
    id: 'REQ-001',
    reportedBy: 'Arun Kumar',
    contact: '+91-98001-00101',
    disasterType: 'flood',
    alertColor: 'red',
    category: 'medical',
    location: 'Sector 7, Riverside Zone',
    description: 'Family of 5 stranded on rooftop. Water at 2nd floor. Elderly person with cardiac condition needs urgent medical help.',
    peopleAffected: 5,
    urgency: 'critical',
    needs: ['rescue', 'medical'],
    submittedAt: '2026-12-10T06:30:00',
    status: 'in-progress',
    assignedVehicle: 'VH-01',
    agentPlanId: 'PLAN-001',
    sosFlag: false,
  },
  {
    id: 'REQ-002',
    reportedBy: 'Ramesh Patel',
    contact: '+91-98001-00102',
    disasterType: 'flood',
    alertColor: 'orange',
    category: 'supplies',
    location: 'Old Town Market Area',
    description: '~60 people sheltering in community hall. Running critically low on food and drinking water. Children and elderly present.',
    peopleAffected: 60,
    urgency: 'high',
    needs: ['food', 'water', 'medicine'],
    submittedAt: '2026-12-10T07:45:00',
    status: 'pending',
    assignedVehicle: null,
    agentPlanId: null,
    sosFlag: false,
  },
  {
    id: 'REQ-003',
    reportedBy: 'Sunita Verma',
    contact: '+91-98001-00103',
    disasterType: 'flood',
    alertColor: 'yellow',
    category: 'evacuation',
    location: '5th Cross, Greenfield Suburb',
    description: 'Street completely flooded. 12 households with ~32 people cannot evacuate safely. Need transport to relief camp.',
    peopleAffected: 32,
    urgency: 'medium',
    needs: ['transport', 'shelter'],
    submittedAt: '2026-12-10T08:15:00',
    status: 'pending',
    assignedVehicle: null,
    agentPlanId: null,
    sosFlag: false,
  },
  {
    id: 'REQ-004',
    reportedBy: 'Priya Rajan',
    contact: '+91-98001-00104',
    disasterType: 'flood',
    alertColor: 'red',
    category: 'medical',
    location: 'Block C, Area B',
    description: 'Pregnant woman needs immediate medical assistance. All hospital roads flooded. Emergency delivery possible.',
    peopleAffected: 2,
    urgency: 'critical',
    needs: ['medical', 'transport'],
    submittedAt: '2026-12-10T07:10:00',
    status: 'in-progress',
    assignedVehicle: 'VH-02',
    agentPlanId: 'PLAN-002',
    sosFlag: true,
  },
]

const SEED_SUPPLIES = [
  { id: 'SUP-01', name: 'Drinking Water (20L)', available: 450, total: 600, unit: 'cans',    category: 'water',   warehouse: 'WH-Central', lowThreshold: 150, perPerson: 2 },
  { id: 'SUP-02', name: 'Food Packets (1-day)', available: 820, total: 1200, unit: 'packets', category: 'food',    warehouse: 'WH-Central', lowThreshold: 200, perPerson: 3 },
  { id: 'SUP-03', name: 'Emergency Med Kits',   available: 48,  total: 80,   unit: 'kits',    category: 'medical', warehouse: 'WH-Medical', lowThreshold: 20,  perPerson: 0.5 },
  { id: 'SUP-04', name: 'Blankets',             available: 220, total: 400,  unit: 'pieces',  category: 'shelter', warehouse: 'WH-Central', lowThreshold: 80,  perPerson: 1 },
  { id: 'SUP-05', name: 'Life Jackets',         available: 65,  total: 100,  unit: 'pieces',  category: 'safety',  warehouse: 'WH-Central', lowThreshold: 20,  perPerson: 1 },
  { id: 'SUP-06', name: 'Rescue Ropes (50m)',   available: 18,  total: 30,   unit: 'coils',   category: 'safety',  warehouse: 'WH-Central', lowThreshold: 8,   perPerson: 0 },
  { id: 'SUP-07', name: 'Portable Generators',  available: 4,   total: 8,    unit: 'units',   category: 'power',   warehouse: 'WH-Depot',   lowThreshold: 2,   perPerson: 0 },
  { id: 'SUP-08', name: 'Medicines (Emergency)',available: 12,  total: 20,   unit: 'boxes',   category: 'medical', warehouse: 'WH-Medical', lowThreshold: 5,   perPerson: 0.2 },
  { id: 'SUP-09', name: 'Tarpaulins',           available: 90,  total: 150,  unit: 'sheets',  category: 'shelter', warehouse: 'WH-Depot',   lowThreshold: 30,  perPerson: 0.3 },
  { id: 'SUP-10', name: 'Torches + Batteries',  available: 35,  total: 60,   unit: 'sets',    category: 'safety',  warehouse: 'WH-Central', lowThreshold: 10,  perPerson: 0.5 },
]

const SEED_VEHICLES = [
  { id:'VH-01', name:'Rescue Boat Alpha',   type:'boat',       status:'deployed',    crew:4, capacity:15, fuel:72, location:'Sector 7, Riverside', dest:'Sector 7', assignedReq:'REQ-001', contact:'+91-98001-00201' },
  { id:'VH-02', name:'Ambulance Unit 2',    type:'ambulance',  status:'deployed',    crew:2, capacity:4,  fuel:55, location:'Area B, Greenfield',   dest:'Block C',  assignedReq:'REQ-004', contact:'+91-98001-00202' },
  { id:'VH-03', name:'Supply Truck Bravo',  type:'truck',      status:'standby',     crew:3, capacity:50, fuel:90, location:'Central Relief Hub',   dest:null,       assignedReq:null,       contact:'+91-98001-00203' },
  { id:'VH-04', name:'Rescue Boat Beta',    type:'boat',       status:'deployed',    crew:3, capacity:12, fuel:48, location:'Sector 7, Riverside',  dest:'Sector 7', assignedReq:'REQ-001', contact:'+91-98001-00204' },
  { id:'VH-05', name:'Fire Rescue Unit',    type:'fire',       status:'standby',     crew:5, capacity:8,  fuel:65, location:'Fire Station Central', dest:null,       assignedReq:null,       contact:'+91-98001-00205' },
  { id:'VH-06', name:'Rescue Boat Gamma',   type:'boat',       status:'standby',     crew:3, capacity:10, fuel:80, location:'Central Relief Hub',   dest:null,       assignedReq:null,       contact:'+91-98001-00206' },
  { id:'VH-07', name:'Helicopter Unit 1',   type:'helicopter', status:'standby',     crew:2, capacity:6,  fuel:95, location:'Central Helipad',      dest:null,       assignedReq:null,       contact:'+91-98001-00207' },
  { id:'VH-08', name:'Ambulance Unit 8',    type:'ambulance',  status:'maintenance', crew:0, capacity:4,  fuel:20, location:'Maintenance Depot',    dest:null,       assignedReq:null,       contact:'+91-98001-00208' },
  { id:'VH-09', name:'Large Supply Truck',  type:'truck',      status:'standby',     crew:2, capacity:80, fuel:88, location:'WH-Central Depot',     dest:null,       assignedReq:null,       contact:'+91-98001-00209' },
  { id:'VH-10', name:'Medical Van Delta',   type:'ambulance',  status:'standby',     crew:3, capacity:6,  fuel:76, location:'Medical Warehouse',    dest:null,       assignedReq:null,       contact:'+91-98001-00210' },
]

const SEED_ROUTES = [
  {
    id: 'RT-01',
    name: 'Central Hub → Sector 7',
    origin: 'Central Relief Hub',
    destination: 'Sector 7, Riverside Zone',
    distance: '4.2 km',
    estimatedTime: '18 min',
    status: 'clear',
    segments: [
      { road: 'NH-48 (Main)', status: 'clear',   note: 'Open, minor waterlogging' },
      { road: 'Riverside Rd', status: 'flooded', note: 'Avoid — 1.2m water depth' },
      { road: 'Alt: North Bypass', status: 'clear', note: 'Recommended alternate' },
    ],
    recommended: true,
  },
  {
    id: 'RT-02',
    name: 'Central Hub → Old Town',
    origin: 'Central Relief Hub',
    destination: 'Old Town Market Area',
    distance: '2.8 km',
    estimatedTime: '12 min',
    status: 'partial',
    segments: [
      { road: 'Market St',        status: 'flooded', note: 'Avoid — road closed' },
      { road: 'Alt: Ring Road',   status: 'clear',   note: 'Use Ring Road detour (+0.9 km)' },
      { road: 'Old Town Lane',    status: 'clear',   note: 'Last 400m accessible' },
    ],
    recommended: true,
  },
  {
    id: 'RT-03',
    name: 'Central Hub → Greenfield',
    origin: 'Central Relief Hub',
    destination: '5th Cross, Greenfield Suburb',
    distance: '6.1 km',
    estimatedTime: '25 min',
    status: 'clear',
    segments: [
      { road: 'OMR Highway',       status: 'clear',   note: 'Open, slight delay' },
      { road: 'Greenfield Ave',    status: 'flooded', note: 'Avoid — waterlogged' },
      { road: 'Alt: West Feeder',  status: 'clear',   note: 'Recommended alternate' },
    ],
    recommended: true,
  },
  {
    id: 'RT-04',
    name: 'Medical WH → Block C',
    origin: 'Medical Warehouse',
    destination: 'Block C, Area B',
    distance: '3.5 km',
    estimatedTime: '15 min',
    status: 'partial',
    segments: [
      { road: 'Hospital Rd',       status: 'flooded', note: 'Flooded — do not use' },
      { road: 'Alt: Canal Bypass', status: 'clear',   note: 'Use canal road' },
      { road: 'Block C Access',    status: 'clear',   note: 'Accessible from north' },
    ],
    recommended: false,
  },
]

// ── Weather (simulated) ───────────────────────────────────────
export const weatherData = {
  _simulated: true,
  location: 'Chennai Metropolitan Area',
  updatedAt: '2026-12-10T09:30:00',
  current: {
    temp: 28, feelsLike: 32, humidity: 88,
    windSpeed: 42, windDirection: 'NE',
    rainfall: 85, rainfallLast24h: 240,
    condition: 'Heavy Rain', conditionCode: 'storm',
    visibility: 1.2, pressure: 1002, uvIndex: 1,
  },
  forecast: [
    { hour: '10:00', rain: 90,  temp: 27, wind: 45 },
    { hour: '11:00', rain: 85,  temp: 27, wind: 48 },
    { hour: '12:00', rain: 95,  temp: 26, wind: 52 },
    { hour: '13:00', rain: 100, temp: 25, wind: 55 },
    { hour: '14:00', rain: 95,  temp: 25, wind: 50 },
    { hour: '15:00', rain: 80,  temp: 26, wind: 42 },
    { hour: '16:00', rain: 65,  temp: 27, wind: 38 },
    { hour: '17:00', rain: 50,  temp: 27, wind: 35 },
  ],
  riverLevels: [
    { name: 'Cooum River',       current: 4.2, danger: 4.0, warning: 3.5, unit: 'm', trend: 'rising' },
    { name: 'Adyar River',       current: 3.8, danger: 4.5, warning: 3.8, unit: 'm', trend: 'stable' },
    { name: 'Buckingham Canal',  current: 2.9, danger: 3.2, warning: 2.8, unit: 'm', trend: 'rising' },
  ],
  alerts: [
    { level: 'red',    message: 'Red Alert: Extremely heavy rainfall (>204mm) expected until 18:00.' },
    { level: 'orange', message: 'Orange Alert: Storm surge warning for coastal areas.' },
    { level: 'yellow', message: 'Yellow Alert: River Cooum above danger level — expect flash flooding.' },
  ],
  riskFactors: [
    'Rainfall exceeds flood threshold (200mm/day)',
    'River Cooum above danger mark',
    'Wind speed dangerous for aerial operations',
    'Visibility critically low for road travel',
    'Storm surge risk on coastline',
  ],
}

export const rainfallTrendData = [
  { day: 'Dec 4', rainfall: 12 }, { day: 'Dec 5', rainfall: 35 },
  { day: 'Dec 6', rainfall: 60 }, { day: 'Dec 7', rainfall: 110 },
  { day: 'Dec 8', rainfall: 180 },{ day: 'Dec 9', rainfall: 210 },
  { day: 'Dec 10', rainfall: 240 },
]

export const alertTrendData = [
  { day: 'Dec 4',  critical: 1, warning: 2, safe: 5 },
  { day: 'Dec 5',  critical: 2, warning: 3, safe: 4 },
  { day: 'Dec 6',  critical: 1, warning: 4, safe: 3 },
  { day: 'Dec 7',  critical: 3, warning: 5, safe: 2 },
  { day: 'Dec 8',  critical: 4, warning: 6, safe: 2 },
  { day: 'Dec 9',  critical: 3, warning: 4, safe: 3 },
  { day: 'Dec 10', critical: 4, warning: 3, safe: 1 },
]

export const reliefCamps = [
  { id: 'CAMP-01', name: 'Camp Alpha', location: 'Sector 3 Community Hall', capacity: 200, occupied: 165, status: 'operational', supplies: 'adequate' },
  { id: 'CAMP-02', name: 'Camp Beta',  location: 'City School No. 7',       capacity: 300, occupied: 280, status: 'near-full',   supplies: 'low' },
  { id: 'CAMP-03', name: 'Camp Gamma', location: 'District Stadium',        capacity: 500, occupied: 90,  status: 'operational', supplies: 'adequate' },
]

export const warehouses = [
  { id: 'WH-Central', name: 'Central Relief Hub',  location: 'Anna Nagar, Chennai',  lat: 13.0850, lng: 80.2100 },
  { id: 'WH-Medical', name: 'Medical Warehouse',    location: 'Egmore, Chennai',       lat: 13.0780, lng: 80.2600 },
  { id: 'WH-Depot',   name: 'Equipment Depot',      location: 'Tambaram, Chennai',     lat: 12.9240, lng: 80.1270 },
]

// ── State accessors ───────────────────────────────────────────
export function getRequests()   { return load(KEYS.requests, SEED_REQUESTS) }
export function getSupplies()   { return load(KEYS.supplies, SEED_SUPPLIES) }
export function getVehicles()   { return load(KEYS.vehicles, SEED_VEHICLES) }
export function getRoutes()     { return SEED_ROUTES }
export function getAgentLog()   { return load(KEYS.agentLog, []) }
export function getPlans()      { return load(KEYS.plans, []) }

export function saveRequests(v) { save(KEYS.requests, v) }
export function saveSupplies(v) { save(KEYS.supplies, v) }
export function saveVehicles(v) { save(KEYS.vehicles, v) }
export function saveAgentLog(v) { save(KEYS.agentLog, v) }
export function savePlans(v)    { save(KEYS.plans, v) }

export function addRequest(req) {
  const all = getRequests()
  // Prevent duplicate IDs — guard against double-submit or React StrictMode double-invoke
  if (all.some(r => r.id === req.id)) return all
  all.unshift(req)
  saveRequests(all)
  return all
}

export function updateRequest(id, patch) {
  const all = getRequests().map(r => r.id === id ? { ...r, ...patch } : r)
  saveRequests(all)
  return all
}

export function updateSupply(id, patch) {
  const all = getSupplies().map(s => s.id === id ? { ...s, ...patch } : s)
  saveSupplies(all)
  return all
}

export function updateVehicle(id, patch) {
  const all = getVehicles().map(v => v.id === id ? { ...v, ...patch } : v)
  saveVehicles(all)
  return all
}

export function appendAgentLog(entry) {
  const log = getAgentLog()
  // Prevent duplicate log IDs (guards against StrictMode double-fire)
  if (log.some(e => e.id === entry.id)) return
  log.unshift(entry)
  saveAgentLog(log.slice(0, 100)) // cap at 100 entries
}

export function addPlan(plan) {
  const all = getPlans()
  // Prevent duplicate plan IDs
  if (all.some(p => p.id === plan.id)) return
  all.unshift(plan)
  savePlans(all)
}

export function resetToDefaults() {
  Object.values(KEYS).forEach(k => localStorage.removeItem(k))
}

// ── ID generators ─────────────────────────────────────────────
export function newRequestId() {
  const all = getRequests()
  const nums = all.map(r => parseInt(r.id.replace('REQ-', '')) || 0)
  return `REQ-${String(Math.max(0, ...nums) + 1).padStart(3, '0')}`
}

export function newPlanId() {
  const all = getPlans()
  return `PLAN-${String(all.length + 1).padStart(3, '0')}`
}

// ── Scenario seeds (for hackathon demo) ──────────────────────
export const DEMO_SCENARIOS = [
  {
    id: 'scenario-1',
    title: 'Scenario 1 — Medical Emergency',
    desc: 'Flood-affected village needs urgent medical assistance',
    prefill: {
      disasterType: 'flood', alertColor: 'red', category: 'medical',
      location: 'Flood Village Alpha, Sector 12',
      description: 'Village cut off by floodwater. 3 people with serious injuries. No medical access.',
      peopleAffected: '45', urgency: 'critical', needs: ['rescue', 'medical'],
    },
  },
  {
    id: 'scenario-2',
    title: 'Scenario 2 — Food & Water Shortage',
    desc: 'Village requires food and drinking water supplies',
    prefill: {
      disasterType: 'flood', alertColor: 'orange', category: 'supplies',
      location: 'Relief Shelter Bravo, Zone 4',
      description: 'Community of 80 people sheltering. Food and water will run out within 12 hours.',
      peopleAffected: '80', urgency: 'high', needs: ['food', 'water', 'medicine'],
    },
  },
  {
    id: 'scenario-3',
    title: 'Scenario 3 — Safe Relocation',
    desc: 'Residents need transportation to a safer location',
    prefill: {
      disasterType: 'cyclone', alertColor: 'yellow', category: 'evacuation',
      location: 'Coastal Village Gamma, Beach Road',
      description: 'Cyclone warning. 55 residents in low-lying area. Requesting evacuation transport.',
      peopleAffected: '55', urgency: 'medium', needs: ['transport', 'shelter'],
    },
  },
]

// ============================================================
// ResQLink — Offline Communication Network Data
// ⚠️ ALL COMMUNICATION IS SIMULATED unless real hardware is connected
// ============================================================

const RESQLINK_KEY = 'resqflow_resqlink'

const SEED_COMMS = {
  pendingMessages: [
    {
      id: 'MSG-001',
      text: 'REQ-001: Cardiac emergency – family of 5 stranded at Sector 7.',
      priority: 'critical',
      origin: 'Village A',
      destination: 'Rescue Centre',
      createdAt: '2026-12-10T06:32:00',
      deliveredAt: null,
      status: 'pending',
      channel: 'LoRa',
    },
    {
      id: 'MSG-002',
      text: 'REQ-002: 60 people need food/water at Old Town Market.',
      priority: 'high',
      origin: 'Village B',
      destination: 'Rescue Centre',
      createdAt: '2026-12-10T07:48:00',
      deliveredAt: null,
      status: 'relaying',
      channel: 'LoRa',
    },
    {
      id: 'MSG-003',
      text: 'REQ-003: Bridge collapse – road access cut off, North Colony.',
      priority: 'medium',
      origin: 'Village A',
      destination: 'Rescue Centre',
      createdAt: '2026-12-10T08:10:00',
      deliveredAt: null,
      status: 'queued',
      channel: 'Radio',
    },
  ],
  deliveredMessages: [
    {
      id: 'MSG-D01',
      text: 'REQ-004: Water level stabilised in South Ward – team can proceed.',
      priority: 'low',
      origin: 'Village B',
      destination: 'Rescue Centre',
      createdAt: '2026-12-10T05:00:00',
      deliveredAt: '2026-12-10T05:14:00',
      status: 'delivered',
      channel: 'Internet',
    },
  ],
  loraNodes: [
    { id: 'NODE-01', label: 'Village A Hub',    x: 80,  y: 160, status: 'active',   relay: false },
    { id: 'NODE-02', label: 'Forest Relay 1',   x: 200, y: 100, status: 'active',   relay: true  },
    { id: 'NODE-03', label: 'Forest Relay 2',   x: 310, y: 190, status: 'inactive', relay: true  },
    { id: 'NODE-04', label: 'Village B Hub',    x: 420, y: 130, status: 'active',   relay: false },
    { id: 'NODE-05', label: 'Hill Relay',       x: 250, y: 280, status: 'active',   relay: true  },
    { id: 'NODE-06', label: 'Rescue Centre',    x: 540, y: 210, status: 'active',   relay: false },
  ],
  loraLinks: [
    { from: 'NODE-01', to: 'NODE-02' },
    { from: 'NODE-02', to: 'NODE-04' },
    { from: 'NODE-01', to: 'NODE-05' },
    { from: 'NODE-05', to: 'NODE-06' },
    { from: 'NODE-04', to: 'NODE-06' },
    { from: 'NODE-02', to: 'NODE-06' },
  ],
  radioMessages: [],
  lastSync: null,
}

export function getCommsData() {
  return load(RESQLINK_KEY, SEED_COMMS)
}

export function saveCommsData(data) {
  save(RESQLINK_KEY, data)
}

export function addPendingMessage(msg) {
  const data = getCommsData()
  const newMsg = {
    id: `MSG-${Date.now()}`,
    createdAt: new Date().toISOString(),
    deliveredAt: null,
    status: 'queued',
    ...msg,
  }
  data.pendingMessages = [newMsg, ...data.pendingMessages]
  saveCommsData(data)
  return newMsg
}

export function markMessageDelivered(msgId) {
  const data = getCommsData()
  const idx = data.pendingMessages.findIndex(m => m.id === msgId)
  if (idx !== -1) {
    const msg = { ...data.pendingMessages[idx], status: 'delivered', deliveredAt: new Date().toISOString() }
    data.pendingMessages.splice(idx, 1)
    data.deliveredMessages = [msg, ...data.deliveredMessages]
    data.lastSync = new Date().toISOString()
    saveCommsData(data)
    return msg
  }
  return null
}

export function addRadioMessage(text) {
  const data = getCommsData()
  const msg = { id: `RADIO-${Date.now()}`, text, savedAt: new Date().toISOString() }
  data.radioMessages = [msg, ...(data.radioMessages || [])].slice(0, 20)
  saveCommsData(data)
  return msg
}

export function syncPendingMessages() {
  // Simulates syncing – marks all queued messages as delivered when online
  const data = getCommsData()
  const now = new Date().toISOString()
  const toSync = data.pendingMessages.filter(m => m.status === 'queued' || m.status === 'pending')
  toSync.forEach(m => {
    m.status = 'delivered'
    m.deliveredAt = now
    data.deliveredMessages = [m, ...data.deliveredMessages]
  })
  data.pendingMessages = data.pendingMessages.filter(m => m.status === 'relaying')
  data.lastSync = now
  saveCommsData(data)
  return toSync.length
}

// ============================================================
// ResQTrack — Request Tracking Data Layer
// ⚠️  SIMULATED tracking — no live GPS or dispatch system
// ============================================================

// Seven canonical tracking stages
export const TRACKING_STAGES = [
  { id: 'submitted',          label: 'Request Submitted',   icon: '📋', desc: 'Your request has been received by the system.'                        },
  { id: 'under_review',       label: 'Under Review',        icon: '🔍', desc: 'Coordinator is reviewing your request details.'                       },
  { id: 'accepted',           label: 'Request Accepted',    icon: '✅', desc: 'Your request has been accepted and prioritised.'                       },
  { id: 'resources_assigned', label: 'Resources Assigned',  icon: '📦', desc: 'Supplies and equipment have been allocated for your request.'          },
  { id: 'vehicle_dispatched', label: 'Vehicle Dispatched',  icon: '🚦', desc: 'A rescue/supply vehicle has been dispatched from base.'               },
  { id: 'vehicle_en_route',   label: 'Vehicle On The Way',  icon: '🚤', desc: 'Vehicle is on route to your location.'                                },
  { id: 'delivered',          label: 'Assistance Delivered',icon: '🎯', desc: 'Help has arrived at your location. Request complete.'                  },
]

// Supply sub-stage pipeline shown inside a request's supply tracking panel
export const SUPPLY_STAGES = [
  { id: 'received',   label: 'Request Received',  icon: '📥' },
  { id: 'checked',    label: 'Inventory Checked',  icon: '🔍' },
  { id: 'prepared',   label: 'Supplies Prepared',  icon: '📦' },
  { id: 'dispatched', label: 'Supplies Dispatched',icon: '🚚' },
  { id: 'delivered',  label: 'Supplies Delivered', icon: '✅' },
]

// Map request `status` → which tracking stage is current
function statusToStageIndex(req) {
  if (req.status === 'resolved') return 6
  if (req.status === 'in-progress') {
    if (req.assignedVehicle) return 4   // vehicle dispatched
    if (req.agentPlanId)     return 3   // resources assigned
    return 2                             // accepted
  }
  if (req.status === 'pending') return 1 // under review
  return 0                               // just submitted
}

// Build timeline array from a request object
export function buildTimeline(req) {
  const currentIdx = statusToStageIndex(req)
  return TRACKING_STAGES.map((stage, i) => {
    const done    = i < currentIdx
    const current = i === currentIdx
    const pending = i > currentIdx

    // Assign plausible timestamps for completed stages
    let time = null
    if (done || current) {
      const base = new Date(req.submittedAt).getTime()
      time = new Date(base + i * 12 * 60000).toISOString()   // +12 min per stage
    }
    return { ...stage, done, current, pending, time }
  })
}

// Build supply stage array for a request
export function buildSupplyTimeline(req) {
  const currentIdx = statusToStageIndex(req)
  // supply stages lag one step behind tracking
  const supplyIdx = Math.max(0, Math.min(currentIdx - 1, SUPPLY_STAGES.length - 1))
  return SUPPLY_STAGES.map((stage, i) => {
    const done    = i < supplyIdx
    const current = i === supplyIdx
    const pending = i > supplyIdx
    let time = null
    if (done || current) {
      const base = new Date(req.submittedAt).getTime()
      time = new Date(base + (i + 1) * 15 * 60000).toISOString()
    }
    return { ...stage, done, current, pending, time }
  })
}

// Advance a request one tracking stage (called by coordinator integration)
export function advanceRequestStage(reqId) {
  const all  = getRequests()
  const req  = all.find(r => r.id === reqId)
  if (!req) return null

  const idx  = statusToStageIndex(req)
  const next = idx + 1

  let patch = {}
  if (next === 2) patch = { status: 'in-progress' }
  if (next === 3) patch = { status: 'in-progress' }
  if (next === 4) patch = { status: 'in-progress' }
  if (next === 5) patch = { status: 'in-progress' }
  if (next >= 6)  patch = { status: 'resolved' }

  const updated = updateRequest(reqId, {
    ...patch,
    lastTrackingStage: TRACKING_STAGES[Math.min(next, TRACKING_STAGES.length - 1)].id,
    lastTrackingUpdatedAt: new Date().toISOString(),
    lastUpdateChannel: navigator.onLine ? 'online' : 'offline_pending',
  })
  return updated
}

// In-app notifications stored per session (not persisted — ephemeral)
const NOTIF_KEY = 'resqflow_notifications'
export function getNotifications()   { return load(NOTIF_KEY, []) }
export function saveNotifications(v) { save(NOTIF_KEY, v) }

export function pushNotification(reqId, message, type = 'info') {
  const all = getNotifications()
  all.unshift({
    id:        `NOTIF-${Date.now()}`,
    reqId,
    message,
    type,       // info | success | warning | error
    readAt:     null,
    createdAt:  new Date().toISOString(),
    online:     navigator.onLine,
  })
  saveNotifications(all.slice(0, 50))
}

export function markNotificationRead(id) {
  const all = getNotifications().map(n =>
    n.id === id ? { ...n, readAt: new Date().toISOString() } : n
  )
  saveNotifications(all)
}

export function markAllNotificationsRead() {
  const all = getNotifications().map(n => ({ ...n, readAt: new Date().toISOString() }))
  saveNotifications(all)
}
