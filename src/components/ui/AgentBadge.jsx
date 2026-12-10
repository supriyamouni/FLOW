import React from 'react'

const AGENTS = {
  WeatherAgent:     { icon: '🌦️', color: 'bg-blue-100 text-blue-800 border-blue-200' },
  SupplyAgent:      { icon: '📦', color: 'bg-orange-100 text-orange-800 border-orange-200' },
  VehicleAgent:     { icon: '🚤', color: 'bg-purple-100 text-purple-800 border-purple-200' },
  RouteAgent:       { icon: '🗺️', color: 'bg-green-100 text-green-800 border-green-200' },
  CoordinatorAgent: { icon: '🤖', color: 'bg-navy-100 text-navy-800 border-navy-200' },
  Orchestrator:     { icon: '⚙️', color: 'bg-gray-100 text-gray-700 border-gray-200' },
}

export default function AgentBadge({ agent, className = '' }) {
  const a = AGENTS[agent] || { icon: '🔧', color: 'bg-gray-100 text-gray-700 border-gray-200' }
  return (
    <span className={`agent-badge ${a.color} ${className}`}>
      <span>{a.icon}</span>
      <span>{agent}</span>
    </span>
  )
}

export function agentMeta(agent) {
  return AGENTS[agent] || { icon: '🔧', color: 'bg-gray-100 text-gray-700 border-gray-200' }
}
