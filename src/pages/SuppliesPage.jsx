import React, { useState } from 'react'
import { getSupplies, updateSupply, warehouses } from '../data/resqflowData'

const CAT_ICONS = { water:'💧', food:'🍱', medical:'💊', shelter:'🏠', safety:'🦺', power:'⚡', misc:'📦' }
const CAT_COLORS = {
  water:   'bg-blue-50 border-blue-200 text-blue-800',
  food:    'bg-green-50 border-green-200 text-green-800',
  medical: 'bg-red-50 border-red-200 text-red-800',
  shelter: 'bg-purple-50 border-purple-200 text-purple-800',
  safety:  'bg-orange-50 border-orange-200 text-orange-800',
  power:   'bg-yellow-50 border-yellow-200 text-yellow-800',
}

function SupplyRow({ item, onUpdate }) {
  const [editing, setEditing] = useState(false)
  const [qty, setQty] = useState('')
  const pct = Math.round((item.available / item.total) * 100)
  const low = item.available < item.lowThreshold
  const catColor = CAT_COLORS[item.category] || 'bg-gray-50 border-gray-200 text-gray-700'

  function handleAllocate() {
    const n = parseInt(qty)
    if (!n || n <= 0 || n > item.available) return
    onUpdate(item.id, { available: item.available - n })
    setQty('')
    setEditing(false)
  }
  function handleRestock() {
    onUpdate(item.id, { available: item.total })
  }

  return (
    <div className={`p-4 rounded-2xl border ${low ? 'bg-orange-50 border-orange-200' : 'bg-white border-gray-100'} shadow-sm`}>
      <div className="flex items-start justify-between mb-3 flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{CAT_ICONS[item.category] || '📦'}</span>
          <div>
            <div className="font-semibold text-gray-900 text-sm">{item.name}</div>
            <div className="text-xs text-gray-500 font-mono">{item.id} · {item.warehouse}</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {low && <span className="text-xs bg-orange-100 text-orange-700 border border-orange-200 font-bold px-2 py-0.5 rounded-full">⚠️ LOW STOCK</span>}
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border capitalize ${catColor}`}>{item.category}</span>
        </div>
      </div>

      <div className="flex items-center justify-between text-sm mb-1.5">
        <span className="text-gray-500">Available</span>
        <span className={`font-bold ${low ? 'text-orange-600' : 'text-green-600'}`}>
          {item.available} / {item.total} {item.unit}
        </span>
      </div>
      <div className="h-3 bg-gray-100 rounded-full overflow-hidden mb-2">
        <div
          className={`h-full rounded-full transition-all ${pct <= 25 ? 'bg-red-500' : pct <= 50 ? 'bg-orange-400' : 'bg-green-500'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="flex justify-between text-xs text-gray-400 mb-3">
        <span>{pct}% remaining</span>
        <span>Low threshold: {item.lowThreshold} {item.unit}</span>
      </div>

      {editing ? (
        <div className="flex gap-2">
          <input
            type="number" min="1" max={item.available}
            value={qty} onChange={e => setQty(e.target.value)}
            placeholder="Quantity"
            className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-navy-700"
          />
          <button onClick={handleAllocate} className="bg-navy-700 hover:bg-navy-900 text-white text-xs font-semibold px-3 py-2 rounded-xl transition-colors">Allocate</button>
          <button onClick={() => setEditing(false)} className="border border-gray-200 text-gray-600 text-xs font-semibold px-3 py-2 rounded-xl hover:bg-gray-50 transition-colors">Cancel</button>
        </div>
      ) : (
        <div className="flex gap-2">
          <button onClick={() => setEditing(true)} disabled={item.available === 0}
            className="flex-1 bg-navy-50 hover:bg-navy-100 text-navy-700 text-xs font-semibold py-2 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
            📤 Allocate
          </button>
          <button onClick={handleRestock} disabled={item.available === item.total}
            className="flex-1 bg-green-50 hover:bg-green-100 text-green-700 text-xs font-semibold py-2 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
            📥 Restock
          </button>
        </div>
      )}
    </div>
  )
}

export default function SuppliesPage() {
  const [tick, setTick] = useState(0)
  const [catFilter, setCatFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [showLowOnly, setShowLowOnly] = useState(false)

  const supplies = getSupplies()

  function handleUpdate(id, patch) {
    updateSupply(id, patch)
    setTick(n => n + 1)
  }

  const categories = ['all', ...new Set(supplies.map(s => s.category))]
  const filtered = supplies.filter(s => {
    const matchCat  = catFilter === 'all' || s.category === catFilter
    const matchSearch = search === '' || s.name.toLowerCase().includes(search.toLowerCase()) || s.id.toLowerCase().includes(search.toLowerCase())
    const matchLow  = !showLowOnly || s.available < s.lowThreshold
    return matchCat && matchSearch && matchLow
  })

  const totalItems   = supplies.reduce((a,s) => a + s.available, 0)
  const lowCount     = supplies.filter(s => s.available < s.lowThreshold).length
  const critLow      = supplies.filter(s => s.available < s.lowThreshold * 0.5).length

  return (
    <div className="space-y-5">
      <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5 text-xs text-amber-800 font-medium">
        ⚠️ <strong>Simulated inventory</strong> — Quantities shown are demonstration data. Allocate/Restock actions update local state only.
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { icon:'📦', label:'Total Items',  value: supplies.length,  color:'text-navy-700', bg:'bg-navy-50' },
          { icon:'🔢', label:'Total Units',  value: totalItems,       color:'text-blue-700', bg:'bg-blue-50' },
          { icon:'⚠️', label:'Low Stock',    value: lowCount,         color:'text-orange-700', bg:'bg-orange-50' },
          { icon:'🚨', label:'Critical Low', value: critLow,          color:'text-red-700',   bg:'bg-red-50' },
        ].map(s => (
          <div key={s.label} className={`${s.bg} rounded-2xl p-4`}>
            <div className="text-2xl mb-1">{s.icon}</div>
            <div className={`text-2xl font-bold font-display ${s.color}`}>{s.value}</div>
            <div className="text-xs font-semibold text-gray-500 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Warehouse summary */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5">
        <div className="font-display font-bold text-gray-900 text-sm mb-3">🏭 Warehouse Locations</div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {warehouses.map(w => (
            <div key={w.id} className="p-3 bg-gray-50 rounded-xl border border-gray-100">
              <div className="font-semibold text-gray-900 text-xs">{w.name}</div>
              <div className="text-xs text-gray-500 mt-0.5">📍 {w.location}</div>
              <div className="text-xs text-navy-600 font-mono mt-0.5">{w.id}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-4">
        <div className="flex flex-wrap gap-3 items-center">
          <input
            type="text" placeholder="Search supplies…"
            value={search} onChange={e => setSearch(e.target.value)}
            className="border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-navy-700 flex-1 min-w-0"
          />
          <div className="flex gap-1 flex-wrap">
            {categories.map(c => (
              <button key={c} onClick={() => setCatFilter(c)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize transition-colors
                  ${catFilter === c ? 'bg-navy-700 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                {CAT_ICONS[c] || ''} {c}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-gray-700">
            <input type="checkbox" checked={showLowOnly} onChange={e => setShowLowOnly(e.target.checked)} className="accent-orange-500 w-3.5 h-3.5" />
            Low stock only
          </label>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(s => (
          <SupplyRow key={s.id} item={s} onUpdate={handleUpdate} />
        ))}
        {filtered.length === 0 && (
          <div className="col-span-3 text-center py-12 text-gray-400">
            <div className="text-4xl mb-2">📦</div>
            <div>No supplies match the selected filters</div>
          </div>
        )}
      </div>
    </div>
  )
}
