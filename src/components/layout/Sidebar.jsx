import React from 'react'
import { NavLink } from 'react-router-dom'

const navItems = [
  { to: '/dashboard',  icon: '🏠', label: 'Dashboard' },
  { to: '/report',     icon: '🚨', label: 'Report Emergency' },
  { to: '/weather',    icon: '🌦️', label: 'Weather Monitor' },
  { to: '/supplies',   icon: '📦', label: 'Supply Inventory' },
  { to: '/vehicles',   icon: '🚤', label: 'Vehicle Tracking' },
  { to: '/routes',     icon: '🗺️', label: 'Route Planning' },
  { to: '/agents',     icon: '🤖', label: 'AI Agents' },
  { to: '/resqlink',   icon: '📡', label: 'ResQLink' },
  { to: '/resqtrack',  icon: '🔍', label: 'ResQTrack' },
]

export default function Sidebar({ collapsed, onToggle }) {
  return (
    <aside className={`h-full bg-white border-r border-gray-100 flex flex-col sidebar-transition ${collapsed ? 'w-16' : 'w-62'}`}
      style={{ width: collapsed ? '64px' : '248px' }}>
      {/* Logo */}
      <div className={`flex items-center gap-3 px-4 py-5 border-b border-gray-100 ${collapsed ? 'justify-center' : ''}`}>
        <div className="w-9 h-9 bg-gradient-to-br from-red-600 to-navy-700 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm">
          <span className="text-white font-bold text-sm font-display">R</span>
        </div>
        {!collapsed && (
          <div>
            <div className="font-bold text-navy-900 font-display text-base leading-none tracking-tight">ResQFlow</div>
            <div className="text-xs text-gray-400 mt-0.5">AI Emergency Response</div>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 space-y-0.5 px-2 overflow-y-auto scrollbar-hide">
        {!collapsed && (
          <div className="text-xs font-semibold text-gray-400 uppercase tracking-widest px-2 pb-2">Modules</div>
        )}
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            title={collapsed ? item.label : undefined}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150
              ${collapsed ? 'justify-center' : ''}
              ${isActive
                ? 'bg-navy-700 text-white shadow-sm'
                : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`
            }
          >
            <span className="text-lg flex-shrink-0">{item.icon}</span>
            {!collapsed && <span>{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Bottom */}
      <div className="border-t border-gray-100 p-3">
        <button
          onClick={onToggle}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs text-gray-500 hover:bg-gray-50 transition-colors"
        >
          <span>{collapsed ? '→' : '←'}</span>
          {!collapsed && <span>Collapse</span>}
        </button>
        {!collapsed && (
          <div className="mt-2 px-2 text-xs text-gray-400">
            ResQFlow v1.0 · Hackathon Demo<br/>
            <span className="text-amber-500 font-medium">⚠️ Simulated data</span>
          </div>
        )}
      </div>
    </aside>
  )
}
