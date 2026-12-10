import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import AppLayout from './components/layout/AppLayout'
import Landing      from './pages/Landing'
import Dashboard    from './pages/Dashboard'
import ReportPage   from './pages/ReportPage'
import WeatherPage  from './pages/WeatherPage'
import SuppliesPage from './pages/SuppliesPage'
import VehiclesPage from './pages/VehiclesPage'
import RoutesPage   from './pages/RoutesPage'
import AgentsPage    from './pages/AgentsPage'
import ResQLinkPage  from './pages/ResQLinkPage'
import ResQTrackPage from './pages/ResQTrackPage'

function Wrapped({ children }) {
  return <AppLayout>{children}</AppLayout>
}

export default function App() {
  return (
    <Routes>
      <Route path="/"          element={<Landing />} />
      <Route path="/dashboard" element={<Wrapped><Dashboard /></Wrapped>} />
      <Route path="/report"    element={<Wrapped><ReportPage /></Wrapped>} />
      <Route path="/weather"   element={<Wrapped><WeatherPage /></Wrapped>} />
      <Route path="/supplies"  element={<Wrapped><SuppliesPage /></Wrapped>} />
      <Route path="/vehicles"  element={<Wrapped><VehiclesPage /></Wrapped>} />
      <Route path="/routes"    element={<Wrapped><RoutesPage /></Wrapped>} />
      <Route path="/agents"    element={<Wrapped><AgentsPage /></Wrapped>} />
      <Route path="/resqlink"  element={<Wrapped><ResQLinkPage /></Wrapped>} />
      <Route path="/resqtrack" element={<Wrapped><ResQTrackPage /></Wrapped>} />
      <Route path="*"          element={<Navigate to="/" replace />} />
    </Routes>
  )
}
