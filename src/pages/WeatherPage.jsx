import React from 'react'
import { AreaChart, Area, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import { weatherData, rainfallTrendData } from '../data/resqflowData'

const conditionIcon = {
  storm: '⛈️', rain: '🌧️', clear: '☀️', cloudy: '⛅', 'heavy-rain': '🌧️',
}

function RiskBadge({ level }) {
  const c = level === 'red' ? 'bg-red-600 text-white' : level === 'orange' ? 'bg-orange-500 text-white' : 'bg-yellow-500 text-white'
  return <span className={`${c} text-xs font-bold px-2 py-0.5 rounded-full uppercase tracking-wide`}>{level} alert</span>
}

export default function WeatherPage() {
  const w = weatherData
  const c = w.current

  const dangerZoneRiver = w.riverLevels.filter(r => r.current >= r.danger)
  const warningZoneRiver = w.riverLevels.filter(r => r.current >= r.warning && r.current < r.danger)

  return (
    <div className="space-y-5">
      <div className="bg-blue-50 border border-blue-200 rounded-xl px-4 py-2.5 text-xs text-blue-800 font-medium flex items-center gap-2">
        🌦️ <strong>Simulated weather data</strong> — Not connected to any live meteorological service. For demonstration only.
      </div>

      {/* Alert banners */}
      <div className="space-y-2">
        {w.alerts.map((a, i) => (
          <div key={i} className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm
            ${a.level === 'red' ? 'bg-red-600 text-white' : a.level === 'orange' ? 'bg-orange-500 text-white' : 'bg-yellow-500 text-white'}`}>
            <span className="text-xl">{a.level === 'red' ? '🔴' : a.level === 'orange' ? '🟠' : '🟡'}</span>
            {a.message}
          </div>
        ))}
      </div>

      {/* Current conditions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Main weather card */}
        <div className="bg-gradient-to-br from-navy-800 to-navy-950 text-white rounded-2xl p-6 shadow-card">
          <div className="flex items-start justify-between mb-4">
            <div>
              <div className="text-sm font-medium text-blue-200">{c.condition}</div>
              <div className="text-5xl font-bold font-display mt-1">{c.temp}°C</div>
              <div className="text-blue-200 text-sm mt-1">Feels like {c.feelsLike}°C</div>
            </div>
            <div className="text-5xl">{conditionIcon[c.conditionCode] || '🌧️'}</div>
          </div>
          <div className="text-xs text-blue-200 mb-3">📍 {w.location}</div>
          <div className="grid grid-cols-2 gap-2">
            {[
              {label:'Humidity', val:`${c.humidity}%`},
              {label:'Wind',     val:`${c.windSpeed} km/h ${c.windDirection}`},
              {label:'Rainfall', val:`${c.rainfall} mm/h`},
              {label:'Pressure', val:`${c.pressure} hPa`},
              {label:'Visibility',val:`${c.visibility} km`},
              {label:'24h Rain', val:`${c.rainfallLast24h} mm`},
            ].map(m => (
              <div key={m.label} className="bg-white/10 rounded-xl px-3 py-2">
                <div className="text-xs text-blue-200">{m.label}</div>
                <div className="text-sm font-semibold">{m.val}</div>
              </div>
            ))}
          </div>
          <div className="mt-3 text-xs text-blue-300">⚠️ Sample data — not live</div>
        </div>

        {/* Risk factors */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5">
          <div className="font-display font-bold text-gray-900 text-sm mb-4 flex items-center gap-2">
            ⚠️ Identified Risk Factors
          </div>
          <div className="space-y-2">
            {w.riskFactors.map((r, i) => (
              <div key={i} className="flex items-start gap-2 p-2.5 bg-red-50 border border-red-100 rounded-xl text-xs text-red-800">
                <span className="text-red-500 mt-0.5 flex-shrink-0">▶</span>
                <span>{r}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 p-3 bg-orange-50 border border-orange-200 rounded-xl">
            <div className="font-semibold text-orange-800 text-xs mb-1">Operations Advisory</div>
            <div className="text-xs text-orange-700">Wind speed {c.windSpeed} km/h — helicopter operations NOT recommended. Use ground/water routes.</div>
          </div>
        </div>

        {/* 8-hour forecast */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5">
          <div className="font-display font-bold text-gray-900 text-sm mb-4">📈 8-Hour Rainfall Forecast</div>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={w.forecast} margin={{top:0,right:4,left:-25,bottom:0}}>
              <defs>
                <linearGradient id="rainG" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#1d4ed8" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#1d4ed8" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="hour" tick={{fontSize:9}} />
              <YAxis tick={{fontSize:9}} domain={[0,110]} />
              <Tooltip contentStyle={{fontSize:11,borderRadius:8}} />
              <ReferenceLine y={100} stroke="#dc2626" strokeDasharray="4 4" label={{value:'Max',fontSize:9,fill:'#dc2626'}} />
              <Area type="monotone" dataKey="rain" stroke="#1d4ed8" fill="url(#rainG)" strokeWidth={2} name="Rain %" />
            </AreaChart>
          </ResponsiveContainer>
          <div className="text-xs text-gray-400 mt-1 text-center">Peak rainfall expected 13:00 — full capacity</div>
        </div>
      </div>

      {/* River levels */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5">
        <div className="font-display font-bold text-gray-900 text-sm mb-4">🌊 River & Canal Water Levels</div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {w.riverLevels.map(r => {
            const pct = Math.min((r.current / (r.danger * 1.25)) * 100, 100)
            const danger  = r.current >= r.danger
            const warning = r.current >= r.warning && !danger
            const color   = danger ? 'bg-red-500' : warning ? 'bg-orange-400' : 'bg-green-500'
            const textCol = danger ? 'text-red-700' : warning ? 'text-orange-700' : 'text-green-700'
            const bgCol   = danger ? 'bg-red-50 border-red-200' : warning ? 'bg-orange-50 border-orange-200' : 'bg-green-50 border-green-200'
            return (
              <div key={r.name} className={`p-4 rounded-2xl border ${bgCol}`}>
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="font-semibold text-gray-900 text-sm">{r.name}</div>
                    <div className="text-xs text-gray-500 mt-0.5">Trend: {r.trend}</div>
                  </div>
                  <div className={`text-sm font-bold ${textCol}`}>
                    {r.current}{r.unit}
                    {danger && ' 🔴'}
                    {warning && ' 🟠'}
                  </div>
                </div>
                <div className="h-3 bg-gray-200 rounded-full overflow-hidden mb-2">
                  <div className={`h-full ${color} rounded-full transition-all`} style={{width:`${pct}%`}} />
                </div>
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Warning: {r.warning}{r.unit}</span>
                  <span>Danger: {r.danger}{r.unit}</span>
                </div>
                {danger && <div className="mt-2 text-xs font-bold text-red-700 bg-red-100 rounded-lg px-2 py-1">⚠️ ABOVE DANGER LEVEL</div>}
                {warning && <div className="mt-2 text-xs font-bold text-orange-700 bg-orange-100 rounded-lg px-2 py-1">⚠️ WARNING LEVEL REACHED</div>}
              </div>
            )
          })}
        </div>
      </div>

      {/* 7-day trend */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5">
        <div className="font-display font-bold text-gray-900 text-sm mb-4">📊 7-Day Cumulative Rainfall Trend (mm)</div>
        <ResponsiveContainer width="100%" height={180}>
          <AreaChart data={rainfallTrendData} margin={{top:5,right:10,left:-15,bottom:0}}>
            <defs>
              <linearGradient id="rain7G" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#1d4ed8" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#1d4ed8" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f5f5f5" />
            <XAxis dataKey="day" tick={{fontSize:11}} />
            <YAxis tick={{fontSize:11}} />
            <Tooltip contentStyle={{fontSize:12,borderRadius:8}} />
            <ReferenceLine y={200} stroke="#dc2626" strokeDasharray="4 4" label={{value:'Flood threshold (200mm)',fontSize:9,fill:'#dc2626',position:'insideTopLeft'}} />
            <Area type="monotone" dataKey="rainfall" stroke="#1d4ed8" fill="url(#rain7G)" strokeWidth={2.5} name="Rainfall (mm)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Forecast table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5">
        <div className="font-display font-bold text-gray-900 text-sm mb-4">🕐 Hourly Forecast Detail</div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[500px]">
            <thead>
              <tr className="border-b border-gray-100">
                {['Time','Temp (°C)','Rainfall (%)','Wind (km/h)','Risk Level'].map(h => (
                  <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide pb-2 pr-4">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {w.forecast.map(f => {
                const risk = f.rain >= 95 ? 'CRITICAL' : f.rain >= 80 ? 'HIGH' : 'MODERATE'
                const riskCol = risk === 'CRITICAL' ? 'text-red-700 bg-red-50' : risk === 'HIGH' ? 'text-orange-700 bg-orange-50' : 'text-green-700 bg-green-50'
                return (
                  <tr key={f.hour} className="hover:bg-gray-50">
                    <td className="py-2 pr-4 font-mono text-xs">{f.hour}</td>
                    <td className="py-2 pr-4">{f.temp}°C</td>
                    <td className="py-2 pr-4">{f.rain}%</td>
                    <td className="py-2 pr-4">{f.wind} km/h</td>
                    <td className="py-2 pr-4"><span className={`text-xs px-2 py-0.5 rounded-full font-bold ${riskCol}`}>{risk}</span></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
