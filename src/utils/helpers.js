export function formatTime(isoString) {
  if (!isoString) return '—'
  const d = new Date(isoString)
  return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })
}

export function formatDate(isoString) {
  if (!isoString) return '—'
  const d = new Date(isoString)
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function formatDateTime(isoString) {
  if (!isoString) return '—'
  return `${formatDate(isoString)}, ${formatTime(isoString)}`
}

export function timeAgo(isoString) {
  if (!isoString) return '—'
  const now = new Date('2026-12-10T09:30:00')
  const then = new Date(isoString)
  const diffMs = now - then
  const diffMins = Math.floor(diffMs / 60000)
  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins}m ago`
  const diffHrs = Math.floor(diffMins / 60)
  if (diffHrs < 24) return `${diffHrs}h ago`
  return `${Math.floor(diffHrs / 24)}d ago`
}

export function severityConfig(severity) {
  const configs = {
    critical: {
      label: 'Critical',
      bg: 'bg-red-50',
      border: 'border-red-200',
      text: 'text-red-700',
      badge: 'bg-red-100 text-red-700 border border-red-200',
      dot: 'bg-red-500',
      icon: '🔴',
    },
    warning: {
      label: 'Warning',
      bg: 'bg-orange-50',
      border: 'border-orange-200',
      text: 'text-orange-700',
      badge: 'bg-orange-100 text-orange-700 border border-orange-200',
      dot: 'bg-orange-500',
      icon: '🟠',
    },
    safe: {
      label: 'Safe',
      bg: 'bg-green-50',
      border: 'border-green-200',
      text: 'text-green-700',
      badge: 'bg-green-100 text-green-700 border border-green-200',
      dot: 'bg-green-500',
      icon: '🟢',
    },
    monitoring: {
      label: 'Monitoring',
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      text: 'text-blue-700',
      badge: 'bg-blue-100 text-blue-700 border border-blue-200',
      dot: 'bg-blue-500',
      icon: '🔵',
    },
  }
  return configs[severity] || configs.monitoring
}

export function statusConfig(status) {
  const configs = {
    active: { label: 'Active', badge: 'bg-red-100 text-red-700 border border-red-200' },
    'in-progress': { label: 'In Progress', badge: 'bg-blue-100 text-blue-700 border border-blue-200' },
    pending: { label: 'Pending', badge: 'bg-orange-100 text-orange-700 border border-orange-200' },
    resolved: { label: 'Resolved', badge: 'bg-green-100 text-green-700 border border-green-200' },
    monitoring: { label: 'Monitoring', badge: 'bg-gray-100 text-gray-700 border border-gray-200' },
    deployed: { label: 'Deployed', badge: 'bg-red-100 text-red-700 border border-red-200' },
    standby: { label: 'Standby', badge: 'bg-blue-100 text-blue-700 border border-blue-200' },
    maintenance: { label: 'Maintenance', badge: 'bg-gray-100 text-gray-700 border border-gray-200' },
    operational: { label: 'Operational', badge: 'bg-green-100 text-green-700 border border-green-200' },
    'near-full': { label: 'Near Full', badge: 'bg-orange-100 text-orange-700 border border-orange-200' },
  }
  return configs[status] || { label: status, badge: 'bg-gray-100 text-gray-700' }
}

export function vehicleIcon(type) {
  const icons = {
    boat: '🚤',
    ambulance: '🚑',
    truck: '🚛',
    fire: '🚒',
    helicopter: '🚁',
  }
  return icons[type] || '🚗'
}

export function categoryIcon(category) {
  const icons = {
    rescue: '🛟',
    medical: '🏥',
    supplies: '📦',
    evacuation: '🏃',
    food: '🍱',
    water: '💧',
    shelter: '🏠',
    transport: '🚌',
    medicine: '💊',
    safety: '🦺',
    power: '⚡',
  }
  return icons[category] || '📋'
}
