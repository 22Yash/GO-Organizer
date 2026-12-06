import React, { useEffect } from 'react'
import { Routes, Route, useLocation, useNavigate } from "react-router-dom";

import "./App.css";

import Welcome from './pages/Welcome';
import LandingPage from './pages/Landing Page/LandingPage';
import LoginPage from './pages/Login/LoginPage';
import Dashboard from './pages/Dashboard';
import ScanReport from './pages/ScanReport';
import RepoReportsPage from './pages/RepoReportsPage';
import ScanDetails from './components/ScanDetails';
import AllRepositories from './pages/AllRepositories';
import DemoBanner from './components/common/DemoBanner';
import ColdStartBanner from './components/common/ColdStartBanner';
import { startDemo } from './demo/demoMode';

function App() {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get("demo") === "1") {
      startDemo();
      navigate("/dashboard", { replace: true });
    }
  }, [location.search, navigate]);

  return (
    <>
      <div className="h-full w-full overflow-x-hidden">
        <DemoBanner />
        <ColdStartBanner />
        <Routes>
          <Route path="/" element={<LandingPage/>}/>
          <Route path="/login" element={<LoginPage/>}/>
          
          <Route path="/dashboard" element={<Dashboard/>}/>
          <Route path="/welcome" element={<Welcome/>}/>
          <Route path="/scanreport" element={<ScanReport/>} />
          <Route path="/reports" element={<RepoReportsPage/>}/>
          <Route path="/scan-details" element={<ScanDetails/>} />
          <Route path="/repositories" element={<AllRepositories/>} />

        

        </Routes>
      </div>
    </>
  );
}

export default App;
