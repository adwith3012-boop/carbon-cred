# CarbonCred Frontend Source Bundle [Mobile Responsive]

This file contains the complete, mobile-responsive source code for the key frontend components of the CarbonCred Application.

## 1. Main Entry (`src/main.jsx`)
```javascript
import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
)
```

## 2. Global Styles (`src/index.css`)
```css
:root {
  --bg-color: #050505;
  --surface-color: #121212;
  --text-primary: #ffffff;
  --text-secondary: #a1a1aa;
  --accent-primary: #ffffff;
  --accent-secondary: #10b981;
  --border-color: #27272a;
  --font-main: 'Inter', sans-serif;
  --radius-md: 12px;
}

body {
  margin: 0; padding: 0; background-color: var(--bg-color); color: var(--text-primary);
  font-family: var(--font-main); min-height: 100vh;
}

.container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 40px;
}

@media (max-width: 768px) {
  .container {
    padding: 0 20px;
  }
}
/* ... See file for button/panel styles ... */
```

## 3. App Router (`src/App.jsx`)
```javascript
import { Outlet, Link, useLocation, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './components/Login';
import Signup from './components/Signup';
import { Routes, Route } from 'react-router-dom';
import LandingPage from './components/LandingPage';
import Dashboard from './components/Dashboard';

function AppContent() {
  return (
    <div className="app-container">
      <main> <Outlet /> </main>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<AppContent />}>
          <Route index element={<LandingPage />} />
          <Route path="login" element={<Login />} />
          <Route path="signup" element={<Signup />} />
          <Route path="dashboard" element={<Dashboard />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
}
export default App;
```

## 4. Auth Context (`src/context/AuthContext.jsx`)
(Standard Auth Provider Implementation - No visual changes needed for mobile)

## 5. Landing Page (`src/components/LandingPage.jsx`)
Updated with responsive typography and layout.
```javascript
import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import createGlobe from 'cobe';

const LandingPage = () => {
    // ... Globe logic ...
    return (
        <div className="landing-layout">
            <header className="fixed-header">
                <div className="logo">Carbon<span style={{ color: '#4ade80' }}>Cred</span></div>
                <nav>
                    <Link to="/" className="nav-link">Home</Link>
                    <Link to="/dashboard" className="btn-small">Launch App</Link>
                </nav>
            </header>
            <main className="hero-section">
                <h1 className="hero-title">Map the Future of <span className="hollow-text">Green Finance.</span></h1>
                <Link to="/dashboard" className="btn-primary big-btn">Start Earth Scan</Link>
            </main>
             <style>{`
                /* ... Base Styles ... */
                @media (max-width: 900px) {
                    .process-grid { grid-template-columns: 1fr; }
                    .efficiency-metrics { flex-direction: column; gap: 40px; }
                }
                @media (max-width: 768px) {
                    .fixed-header { padding: 20px; }
                    .nav-link { display: none; }
                    .hero-section { padding: 0 20px; }
                    .hero-title { font-size: 2.5rem; }
                    .actions { flex-direction: column; gap: 16px; width: 100%; }
                    .big-btn { width: 100%; justify-content: center; }
                }
            `}</style>
        </div>
    );
};
export default LandingPage;
```

## 6. Dashboard (`src/components/Dashboard.jsx`)
Updated with stacked layout (Map/Controls) for mobile.
```javascript
import React, { useState } from 'react';
import MapExplorer from './MapExplorer';
/* ... imports ... */

const Dashboard = () => {
    /* ... Logic ... */

    return (
        <div className="layout-split">
            <aside className="sidebar">
                {/* ... Controls ... */}
            </aside>
            <main className="map-canvas">
                <MapExplorer />
            </main>
            <style>{`
                .layout-split { display: flex; height: 100vh; width: 100vw; overflow: hidden; background: #050505; }
                .sidebar { width: 400px; flex-shrink: 0; display: flex; flex-direction: column; }
                .map-canvas { flex: 1; position: relative; }

                @media (max-width: 768px) {
                    .layout-split { flex-direction: column-reverse; }
                    .sidebar { 
                        width: 100%; 
                        height: 50%; /* Half screen for controls */
                        border-right: none;
                        border-top: 1px solid #222;
                    }
                    .map-canvas { height: 50%; }
                    .metric-row { flex-direction: column; gap: 12px; }
                }
            `}</style>
        </div>
    );
};
export default Dashboard;
```