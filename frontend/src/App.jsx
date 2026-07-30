import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Navbar from './components/Navbar';
import OverviewPage from './pages/OverviewPage';
import ShipmentTrackingPage from './pages/ShipmentTrackingPage';
import AIDelayPredictionPage from './pages/AIDelayPredictionPage';
import SmartRouteSuggestionPage from './pages/SmartRouteSuggestionPage';
import CarrierComparisonPage from './pages/CarrierComparisonPage';
import InventoryMonitoringPage from './pages/InventoryMonitoringPage';
import ReturnsManagementPage from './pages/ReturnsManagementPage';
import ExceptionManagementPage from './pages/ExceptionManagementPage';
import FleetDriverManagementPage from './pages/FleetDriverManagementPage';
import CustomerNotificationsPage from './pages/CustomerNotificationsPage';
import AnalyticsReportingPage from './pages/AnalyticsReportingPage';
import CommandCenterPage from './pages/CommandCenterPage';
import { api } from './services/api';

export default function App() {
  const [activeTab, setActiveTab] = useState('command-center'); // Standout default screen
  const [simulatorRunning, setSimulatorRunning] = useState(false);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const res = await api.getSimulatorStatus();
        setSimulatorRunning(res.is_running);
        setIsConnected(true);
      } catch (err) {
        setIsConnected(false);
      }
    };
    checkStatus();
    const interval = setInterval(checkStatus, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleToggleSimulator = async () => {
    try {
      const res = await api.toggleSimulator();
      setSimulatorRunning(res.is_running);
    } catch (err) {
      console.error('Failed to toggle simulator:', err);
    }
  };

  const handleStepSimulator = async () => {
    try {
      await api.stepSimulator();
    } catch (err) {
      console.error('Failed to step simulator:', err);
    }
  };

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 pb-12 font-sans selection:bg-cyan-500 selection:text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <Header
          simulatorRunning={simulatorRunning}
          onToggleSimulator={handleToggleSimulator}
          onStepSimulator={handleStepSimulator}
          isConnected={isConnected}
        />

        <Navbar activeTab={activeTab} onChangeTab={(tab) => setActiveTab(tab)} />

        <main>
          {activeTab === 'command-center' && <CommandCenterPage />}
          {activeTab === 'overview' && <OverviewPage onStepSimulator={handleStepSimulator} />}
          {activeTab === 'tracking' && <ShipmentTrackingPage />}
          {activeTab === 'ai-delay' && <AIDelayPredictionPage />}
          {activeTab === 'route-suggestion' && <SmartRouteSuggestionPage />}
          {activeTab === 'carrier-comparison' && <CarrierComparisonPage />}
          {activeTab === 'inventory' && <InventoryMonitoringPage />}
          {activeTab === 'returns' && <ReturnsManagementPage />}
          {activeTab === 'exceptions' && <ExceptionManagementPage />}
          {activeTab === 'fleet' && <FleetDriverManagementPage />}
          {activeTab === 'notifications' && <CustomerNotificationsPage />}
          {activeTab === 'analytics' && <AnalyticsReportingPage />}
        </main>
      </div>
    </div>
  );
}
