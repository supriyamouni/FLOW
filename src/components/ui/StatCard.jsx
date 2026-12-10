import React from 'react'

export default function StatCard({ icon, label, value, sub, trend, color = 'navy' }) {
  const colorMap = {
    navy:   { icon: 'bg-navy-50 text-navy-700',   val: 'text-navy-900' },
    red:    { icon: 'bg-red-50 text-red-600',      val: 'text-red-700' },
    orange: { icon: 'bg-orange-50 text-orange-600', val: 'text-orange-700' },
    green:  { icon: 'bg-green-50 text-green-600',  val: 'text-green-700' },
    blush:  { icon: 'bg-blush-50 text-blush-600',  val: 'text-blush-700' },
  }
  const c = colorMap[color] || colorMap.navy

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5 hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-200">
      <div className="flex items-start justify-between">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl ${c.icon}`}>
          {icon}
        </div>
        {trend !== undefined && (
          <span className={`text-xs font-semibold ${trend >= 0 ? 'text-red-600' : 'text-green-600'}`}>
            {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
          </span>
        )}
      </div>
      <div className={`mt-3 text-2xl font-bold font-display ${c.val}`}>{value}</div>
      <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mt-0.5">{label}</div>
      {sub && <div className="text-xs text-gray-400 mt-1">{sub}</div>}
    </div>
  )
}
