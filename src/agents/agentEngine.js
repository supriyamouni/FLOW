// ============================================================
// ResQFlow — Multi-Agent Engine
// ⚠️ SIMULATED AI — Deterministic rule-based agents.
//    No live API. Never claims to be a live external system.
// ============================================================

import {
  getSupplies, getVehicles, getRoutes, weatherData,
  appendAgentLog, newPlanId, addPlan,
  updateRequest, updateVehicle,
} from '../data/resqflowData.js'

const NOW = () => new Date().toISOString()
const delay = (ms) => new Promise(r => setTimeout(r, ms))

// ── Log helper ────────────────────────────────────────────────
function log(agent, type, message, data = null) {
  const entry = {
    id: `LOG-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    agent, type, message, data, timestamp: NOW(),
  }
  appendAgentLog(entry)
  return entry
}

// ═══════════════════════════════════════════════════════════════
// AGENT 1 — WEATHER AGENT
// ═══════════════════════════════════════════════════════════════
export async function runWeatherAgent(request) {
  await delay(400)
  log('WeatherAgent', 'start', `Analysing weather conditions for: ${request.location}`)

  const w = weatherData.current
  const risks = []
  const warnings = []

  if (w.rainfall > 50)           risks.push('Extreme rainfall — flash flood risk')
  if (w.windSpeed > 40)          risks.push(`High winds (${w.windSpeed} km/h) — aerial ops restricted`)
  if (w.visibility < 2)          risks.push(`Low visibility (${w.visibility} km) — road travel hazardous`)
  if (w.rainfallLast24h > 200)   risks.push('24h rainfall exceeds flood threshold (200mm)')

  const riverDanger = weatherData.riverLevels.filter(r => r.current >= r.danger)
  riverDanger.forEach(r => risks.push(`${r.name} above danger level (${r.current}m/${r.danger}m danger mark)`))

  const isAerialSafe = w.windSpeed < 50 && w.visibility > 0.5
  const isRoadSafe   = w.visibility > 0.5

  if (risks.length > 2) warnings.push('Multiple simultaneous weather hazards — coordinate carefully')
  if (!isAerialSafe)    warnings.push('Helicopter operations NOT recommended in current conditions')
  if (!isRoadSafe)      warnings.push('Road travel severely impaired — use boats where possible')

  const result = {
    agent: 'WeatherAgent',
    condition: w.condition,
    temp: w.temp,
    rainfall: w.rainfall,
    windSpeed: w.windSpeed,
    risks,
    warnings,
    isAerialSafe,
    isRoadSafe,
    riskLevel: risks.length >= 3 ? 'critical' : risks.length >= 2 ? 'high' : 'moderate',
    recommendation: risks.length >= 3
      ? 'Extreme conditions — prioritise boat-based rescue, minimise road operations'
      : 'Proceed with caution — monitor conditions every 30 minutes',
  }

  await delay(300)
  log('WeatherAgent', 'result', `Risk level: ${result.riskLevel} | ${risks.length} hazards identified`, result)
  return result
}

// ═══════════════════════════════════════════════════════════════
// AGENT 2 — SUPPLY AGENT
// ═══════════════════════════════════════════════════════════════
export async function runSupplyAgent(request) {
  await delay(500)
  log('SupplyAgent', 'start', `Checking inventory for ${request.peopleAffected} people at ${request.location}`)

  const supplies = getSupplies()
  const needed = request.needs || []
  const people = Number(request.peopleAffected) || 1

  const categoryMap = {
    medical:   ['medical'],
    food:      ['food', 'water'],
    water:     ['water'],
    rescue:    ['safety'],
    transport: ['safety', 'shelter'],
    shelter:   ['shelter'],
    medicine:  ['medical'],
  }
  const requiredCategories = [...new Set(needed.flatMap(n => categoryMap[n] || [n]))]

  const allocation = []
  const warnings = []
  const unavailable = []

  requiredCategories.forEach(cat => {
    const items = supplies.filter(s => s.category === cat && s.available > 0)
    if (items.length === 0) {
      unavailable.push(cat)
      warnings.push(`⚠️ No ${cat} supplies available in inventory`)
      return
    }
    items.forEach(item => {
      const qty = item.perPerson > 0
        ? Math.min(Math.ceil(people * item.perPerson), item.available)
        : Math.min(2, item.available)
      allocation.push({
        supplyId: item.id,
        name: item.name,
        quantity: qty,
        unit: item.unit,
        warehouse: item.warehouse,
        available: item.available,
      })
      if (item.available < item.lowThreshold) {
        warnings.push(`⚠️ LOW STOCK: ${item.name} — only ${item.available} ${item.unit} remaining`)
      }
    })
  })

  const totalWeight = allocation.reduce((s, a) => s + (a.quantity * 2), 0) // rough kg

  await delay(400)
  const result = {
    agent: 'SupplyAgent',
    allocation,
    warnings,
    unavailable,
    totalItems: allocation.length,
    estimatedWeight: `${totalWeight} kg (est.)`,
    primaryWarehouse: 'WH-Central',
    canFulfil: unavailable.length === 0,
    recommendation: unavailable.length > 0
      ? `Partial fulfilment — missing: ${unavailable.join(', ')}. Request resupply immediately.`
      : `All ${allocation.length} supply items available. Load from ${allocation[0]?.warehouse || 'WH-Central'}.`,
  }

  log('SupplyAgent', 'result', `${allocation.length} items allocated | ${warnings.length} warnings`, result)
  return result
}

// ═══════════════════════════════════════════════════════════════
// AGENT 3 — VEHICLE AGENT
// ═══════════════════════════════════════════════════════════════
export async function runVehicleAgent(request, weatherResult) {
  await delay(600)
  log('VehicleAgent', 'start', `Finding suitable vehicle for ${request.urgency} priority request`)

  const vehicles = getVehicles()
  const standby   = vehicles.filter(v => v.status === 'standby' && v.fuel > 15)
  const people    = Number(request.peopleAffected) || 1
  const isWater   = request.location?.toLowerCase().includes('river') ||
                    request.location?.toLowerCase().includes('sector 7') ||
                    request.category === 'rescue'

  // Scoring: prefer boats if flooded zone; ambulance for medical; truck for supplies
  const typePreference = {
    medical:   ['ambulance', 'truck', 'boat', 'helicopter'],
    supplies:  ['truck', 'boat', 'ambulance'],
    rescue:    ['boat', 'helicopter', 'fire', 'ambulance'],
    evacuation:['truck', 'boat', 'ambulance'],
    default:   ['truck', 'ambulance', 'boat'],
  }

  const pref = typePreference[request.category] || typePreference.default

  // Filter by aerial restriction
  const eligible = standby.filter(v => {
    if (v.type === 'helicopter' && !weatherResult?.isAerialSafe) return false
    return true
  })

  if (eligible.length === 0) {
    log('VehicleAgent', 'warn', 'No standby vehicles available')
    return {
      agent: 'VehicleAgent',
      recommended: null,
      alternatives: [],
      warnings: ['No standby vehicles available. All units deployed.'],
      recommendation: 'All vehicles currently deployed. Monitor for returning units.',
    }
  }

  // Sort by: type preference, capacity fit, fuel
  const scored = eligible.map(v => {
    const typePriority = pref.indexOf(v.type) >= 0 ? pref.length - pref.indexOf(v.type) : 0
    const capacityFit  = v.capacity >= people ? 10 : v.capacity >= people * 0.5 ? 5 : 1
    const fuelScore    = Math.floor(v.fuel / 10)
    return { ...v, score: typePriority * 3 + capacityFit + fuelScore }
  }).sort((a, b) => b.score - a.score)

  const recommended  = scored[0]
  const alternatives = scored.slice(1, 3)

  const warnings = []
  if (recommended.capacity < people) {
    warnings.push(`Vehicle capacity (${recommended.capacity}) less than people affected (${people}). Consider deploying ${alternatives.length} additional vehicles.`)
  }
  if (recommended.fuel < 30) {
    warnings.push(`${recommended.name} fuel at ${recommended.fuel}% — refuel before long deployment`)
  }
  if (weatherResult?.isAerialSafe === false && request.urgency === 'critical') {
    warnings.push('Aerial operations restricted due to weather. Land/water route only.')
  }

  await delay(300)
  const result = {
    agent: 'VehicleAgent',
    recommended,
    alternatives,
    warnings,
    recommendation: `Deploy ${recommended.name} (${recommended.type}, cap: ${recommended.capacity}). Fuel: ${recommended.fuel}%.${
      alternatives.length > 0 ? ` Backup: ${alternatives.map(a => a.name).join(', ')}.` : ''
    }`,
  }

  log('VehicleAgent', 'result', `Recommended: ${recommended.name} | ${alternatives.length} alternatives`, result)
  return result
}

// ═══════════════════════════════════════════════════════════════
// AGENT 4 — ROUTE AGENT
// ═══════════════════════════════════════════════════════════════
export async function runRouteAgent(request, vehicleResult) {
  await delay(500)
  log('RouteAgent', 'start', `Planning route to: ${request.location}`)

  const routes = getRoutes()
  const dest    = request.location?.toLowerCase() || ''

  // Find best matching route by destination string
  const matched = routes.filter(r =>
    dest.includes(r.destination.split(',')[0].toLowerCase()) ||
    r.destination.toLowerCase().includes(dest.split(',')[0]) ||
    dest.includes(r.destination.toLowerCase().split(' ')[0])
  )

  const route = matched.length > 0
    ? matched.sort((a, b) => a.status === 'clear' ? -1 : 1)[0]
    : {
        id: 'RT-GEN',
        name: `Central Hub → ${request.location}`,
        origin: 'Central Relief Hub',
        destination: request.location,
        distance: 'Unknown — verify on-ground',
        estimatedTime: 'Unknown',
        status: 'unknown',
        segments: [
          { road: 'Primary Route', status: 'unknown', note: 'Verify road conditions before dispatch' },
          { road: 'Alternate Route', status: 'unknown', note: 'Contact local authorities' },
        ],
        recommended: false,
      }

  const blockedSegments = route.segments.filter(s => s.status === 'flooded')
  const clearAlternates  = route.segments.filter(s => s.status === 'clear' && s.note?.toLowerCase().includes('alt'))
  const warnings = []

  if (blockedSegments.length > 0) {
    warnings.push(`${blockedSegments.length} road segment(s) flooded/blocked on primary route`)
    blockedSegments.forEach(s => warnings.push(`⚠️ ${s.road}: ${s.note}`))
  }
  if (route.status === 'unknown') {
    warnings.push('Route not in database — ground verification required before dispatch')
  }

  await delay(400)
  const result = {
    agent: 'RouteAgent',
    route,
    blockedSegments,
    clearAlternates,
    warnings,
    safetyNote: '⚠️ Route conditions are based on latest reports, not live verification. Confirm before dispatch.',
    recommendation: blockedSegments.length > 0
      ? `Avoid primary path. Use: ${clearAlternates.map(s => s.road).join(' → ')} (+${blockedSegments.length * 0.9} km est.).`
      : `Route appears passable. Distance: ${route.distance}. ETA: ${route.estimatedTime}.`,
  }

  log('RouteAgent', 'result', `Route: ${route.name} | ${blockedSegments.length} blocked segments`, result)
  return result
}

// ═══════════════════════════════════════════════════════════════
// AGENT 5 — COORDINATOR AGENT
// ═══════════════════════════════════════════════════════════════
export async function runCoordinatorAgent(request, weatherR, supplyR, vehicleR, routeR) {
  await delay(700)
  log('CoordinatorAgent', 'start', `Consolidating response plan for ${request.id} — Priority: ${request.urgency}`)

  // Priority scoring
  const urgencyScore = { critical: 100, high: 70, medium: 40, low: 20 }[request.urgency] || 40
  const colorScore   = { red: 30, orange: 20, yellow: 10 }[request.alertColor] || 10
  const weatherPenalty = weatherR?.riskLevel === 'critical' ? -15 : weatherR?.riskLevel === 'high' ? -8 : 0
  const priorityScore  = urgencyScore + colorScore + weatherPenalty

  const priorityLevel = priorityScore >= 110 ? 'CRITICAL'
    : priorityScore >= 70 ? 'HIGH' : priorityScore >= 40 ? 'MEDIUM' : 'LOW'

  // Dispatch decision
  const canDispatch = !!(vehicleR?.recommended)
  const vehicleName  = vehicleR?.recommended?.name || 'No vehicle available'
  const vehicleId    = vehicleR?.recommended?.id || null

  // ── Incorporate multi-select fields from report ──────────
  const reportedHazards     = request.hazards      || []
  const reportedResources   = request.resources    || []
  const reportedAccessIssues = request.accessIssues || []

  // Build plan steps
  const steps = []
  if (vehicleR?.recommended) {
    steps.push(`Dispatch ${vehicleName} from ${vehicleR.recommended.location}`)
  }
  if (supplyR?.allocation?.length > 0) {
    steps.push(`Load ${supplyR.allocation.length} supply items from ${supplyR.primaryWarehouse}`)
  }
  if (routeR?.route) {
    steps.push(`Travel via ${routeR.route.name} (${routeR.route.distance}, ETA ${routeR.route.estimatedTime})`)
  }
  // Hazard-aware steps
  if (reportedHazards.includes('downed_power')) {
    steps.push('⚡ Contact power utility — downed lines reported at site. Do NOT approach until cleared.')
  }
  if (reportedHazards.includes('gas_leak')) {
    steps.push('💨 Potential gas leak reported — keep ignition sources away; notify fire service.')
  }
  if (reportedHazards.includes('structural')) {
    steps.push('🏚️ Structural damage reported — entry team must assess building stability before entry.')
  }
  if (reportedHazards.includes('fire')) {
    steps.push('🔥 Fire / smoke at location — coordinate with fire service before entry.')
  }
  // Access-aware steps
  if (reportedAccessIssues.includes('aerial_only')) {
    steps.push('🚁 Aerial access only — confirm helicopter availability and landing zone.')
  }
  if (reportedAccessIssues.includes('boat_only') || reportedAccessIssues.includes('flooded_path')) {
    steps.push('⛵ Boat access required — verify marine unit availability.')
  }
  if (reportedAccessIssues.includes('elderly_disabled') || reportedAccessIssues.includes('infants')) {
    steps.push('♿ Vulnerable persons on-site — bring stretchers, infant supplies and additional crew.')
  }
  // On-scene resources note
  if (reportedResources.includes('trained_person')) {
    steps.push('👷 Trained volunteer on-site — coordinate with them on arrival.')
  }
  if (reportedResources.includes('none') || reportedResources.length === 0) {
    steps.push('⚠️ No on-scene resources reported — team must arrive fully self-sufficient.')
  }
  steps.push(`Deliver to ${request.location} — serve ${request.peopleAffected} people`)
  steps.push('Report on-site arrival and incident status')

  // Hazard / access warnings for plan
  const hazardWarnings = []
  if (reportedHazards.length > 0) {
    hazardWarnings.push(`⚠️ Reported hazards: ${reportedHazards.map(h => h.replace(/_/g,' ')).join(', ')}`)
  }
  if (reportedAccessIssues.length > 0) {
    hazardWarnings.push(`🚧 Access constraints: ${reportedAccessIssues.map(a => a.replace(/_/g,' ')).join(', ')}`)
  }

  const allWarnings = [
    ...(weatherR?.warnings || []),
    ...(supplyR?.warnings || []),
    ...(vehicleR?.warnings || []),
    ...(routeR?.warnings || []),
    ...hazardWarnings,
  ]

  const planId = newPlanId()
  const plan = {
    id: planId,
    requestId: request.id,
    createdAt: NOW(),
    priorityLevel,
    priorityScore,
    vehicle: vehicleR?.recommended || null,
    supplyAllocation: supplyR?.allocation || [],
    route: routeR?.route || null,
    steps,
    warnings: allWarnings,
    weatherCondition: weatherR?.condition,
    riskLevel: weatherR?.riskLevel,
    canDispatch,
    status: canDispatch ? 'ready' : 'blocked',
    summary: canDispatch
      ? `${priorityLevel} priority response. Deploy ${vehicleName} with ${supplyR?.allocation?.length || 0} supply items via ${routeR?.route?.name || 'identified route'}. ETA: ${routeR?.route?.estimatedTime || 'TBD'}. ${allWarnings.length} warnings noted.`
      : `Response blocked — ${vehicleR?.recommended ? '' : 'no vehicle available'}. Manual coordination required.`,
  }

  addPlan(plan)

  // Update request with plan + vehicle assignment
  if (vehicleId) {
    updateRequest(request.id, { status: 'in-progress', assignedVehicle: vehicleId, agentPlanId: planId })
    updateVehicle(vehicleId, { status: 'deployed', assignedReq: request.id, dest: request.location })
  } else {
    updateRequest(request.id, { agentPlanId: planId })
  }

  await delay(400)
  log('CoordinatorAgent', 'result', `Plan ${planId} created — ${priorityLevel} priority | ${steps.length} steps`, plan)
  return plan
}

// ═══════════════════════════════════════════════════════════════
// ORCHESTRATOR — runs the full 5-agent pipeline
// ═══════════════════════════════════════════════════════════════
export async function runFullAgentWorkflow(request, onProgress) {
  const steps = [
    { label: 'Emergency received — evaluating category and urgency', agent: null },
    { label: 'Weather Agent analysing conditions…', agent: 'WeatherAgent' },
    { label: 'Supply Agent checking inventory…', agent: 'SupplyAgent' },
    { label: 'Vehicle Agent identifying suitable units…', agent: 'VehicleAgent' },
    { label: 'Route Agent planning delivery path…', agent: 'RouteAgent' },
    { label: 'Coordinator Agent generating response plan…', agent: 'CoordinatorAgent' },
  ]

  const notify = (step, extra = {}) => {
    if (typeof onProgress === 'function') onProgress({ step, total: steps.length, ...steps[step], ...extra })
  }

  notify(0)
  await delay(300)

  notify(1)
  const weatherR  = await runWeatherAgent(request)

  notify(2)
  const supplyR   = await runSupplyAgent(request)

  notify(3)
  const vehicleR  = await runVehicleAgent(request, weatherR)

  notify(4)
  const routeR    = await runRouteAgent(request, vehicleR)

  notify(5)
  const plan      = await runCoordinatorAgent(request, weatherR, supplyR, vehicleR, routeR)

  log('Orchestrator', 'complete', `Full workflow complete for ${request.id}. Plan: ${plan.id}`)

  return { weatherR, supplyR, vehicleR, routeR, plan }
}
