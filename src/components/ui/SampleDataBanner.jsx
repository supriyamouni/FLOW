import React from 'react'

export default function SampleDataBanner() {
  return (
    <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5 flex items-center gap-2 text-xs text-amber-800 font-medium">
      <span className="text-base">⚠️</span>
      <span>
        <strong>Sample data</strong> — All vehicle positions, weather readings, alerts and requests shown here are simulated for demonstration. Not connected to live systems.
      </span>
    </div>
  )
}
