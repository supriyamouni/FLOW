import React, { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { getRequests } from '../../data/resqflowData'

const PAGE_TITLES = {
  '/dashboard': { title: 'Command Dashboard',         icon: '🏠' },
  '/report':    { title: 'Report Emergency',           icon: '🚨' },
  '/weather':   { title: 'Weather Monitor',            icon: '🌦️' },
  '/supplies':  { title: 'Supply Inventory',           icon: '📦' },
  '/vehicles':  { title: 'Vehicle Tracking',           icon: '🚤' },
  '/routes':    { title: 'Route Planning',             icon: '🗺️' },
  '/agents':    { title: 'AI Agent Coordination',      icon: '🤖' },
  '/resqlink':  { title: 'ResQLink – Offline Comms',   icon: '📡' },
  '/resqtrack': { title: 'ResQTrack – Request Tracking',icon: '🔍' },
}

export default function Topbar({ onMobileMenuToggle }) {
  const location = useLocation()
  const [notifOpen, setNotifOpen] = useState(false)

  const page  = PAGE_TITLES[location.pathname] || { title: 'ResQFlow', icon: '🚨' }
  const reqs  = getRequests()
  const critical = reqs.filter(r => r.urgency === 'critical' && r.status !== 'resolved')
  const pending  = reqs.filter(r => r.status === 'pending')

  return (
    <header className="bg-white border-b border-gray-100 px-4 md:px-6 py-3 flex items-center justify-between flex-shrink-0 relative z-20">
      {/* Left */}
      <div className="flex items-center gap-3">
        <button onClick={onMobileMenuToggle} className="md:hidden p-2 rounded-xl hover:bg-gray-100 text-gray-600 text-lg">☰</button>
        <div className="flex items-center gap-2">
          <span className="text-xl">{page.icon}</span>
          <div>
            <h1 className="font-bold text-gray-900 font-display text-base leading-tight">{page.title}</h1>
            <p className="text-xs text-gray-400 hidden sm:block">ResQFlow AI Emergency Platform · Dec 10, 2026</p>
          </div>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2 relative">
        {/* Critical alert indicator */}
        {critical.length > 0 && (
          <div className="hidden sm:flex items-center gap-1.5 bg-red-50 border border-red-200 rounded-full px-3 py-1">
            <span className="w-2 h-2 bg-red-500 rounded-full animate-ping" />
            <span className="text-xs font-bold text-red-700">{critical.length} CRITICAL</span>
          </div>
        )}

        {/* Notification bell */}
        <div className="relative">
          <button
            onClick={() => setNotifOpen(o => !o)}
            className="relative p-2 rounded-xl hover:bg-gray-100 text-gray-600 transition-colors"
          >
            <span className="text-xl">🔔</span>
            {pending.length > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 rounded-full text-white text-xs font-bold flex items-center justify-center">
                {pending.length}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-full mt-2 w-80 bg-white border border-gray-100 rounded-2xl shadow-xl z-50 overflow-hidden animate-fade-in">
              <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                <span className="font-semibold text-gray-900 text-sm">Pending Requests</span>
                <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full font-semibold">{pending.length} pending</span>
              </div>
              <div className="max-h-64 overflow-y-auto">
                {pending.length === 0 ? (
                  <div className="px-4 py-6 text-center text-gray-400 text-sm">All requests assigned ✓</div>
                ) : (
                  pending.slice(0, 5).map(r => (
                    <div key={r.id} className="px-4 py-3 border-b border-gray-50 hover:bg-gray-50">
                      <p className="text-xs font-semibold text-gray-900">{r.id} — {r.location}</p>
                      <p className="text-xs text-gray-500 mt-0.5">{r.peopleAffected} people · {r.category}</p>
                    </div>
                  ))
                )}
              </div>
              <button onClick={() => setNotifOpen(false)} className="w-full py-2.5 text-xs text-navy-700 font-semibold hover:bg-navy-50 transition-colors">
                Close
              </button>
            </div>
          )}
        </div>

        {/* Avatar */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blush-300 to-navy-700 flex items-center justify-center text-white text-xs font-bold">CO</div>
          <div className="hidden sm:block">
            <div className="text-xs font-semibold text-gray-900">Coordinator</div>
            <div className="text-xs text-gray-400">Operations Lead</div>
          </div>
        </div>
      </div>
    </header>
  )
}
