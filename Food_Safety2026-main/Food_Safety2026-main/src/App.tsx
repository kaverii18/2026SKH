import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { Navigation } from './components/Navigation';
import { SimulationControls } from './components/SimulationControls';
import { SplashScreen } from './components/screens/SplashScreen';
import { DashboardScreen } from './components/screens/DashboardScreen';
import { AddBatchScreen } from './components/screens/AddBatchScreen';
import { QRScannerScreen } from './components/screens/QRScannerScreen';
import { TraceabilityTimelineScreen } from './components/screens/TraceabilityTimelineScreen';
import { StorageMonitorScreen } from './components/screens/StorageMonitorScreen';
import { AISpoilagePredictionScreen } from './components/screens/AISpoilagePredictionScreen';
import { SolarPowerMonitorScreen } from './components/screens/SolarPowerMonitorScreen';
import { ConsumerVerificationScreen } from './components/screens/ConsumerVerificationScreen';
import { AlertsScreen } from './components/screens/AlertsScreen';
import { ReportsScreen } from './components/screens/ReportsScreen';
import { TruthVerificationScreen } from './components/screens/TruthVerificationScreen';
import { OfflineSyncBanner } from './components/offline/OfflineSyncBanner';
import { ShelfLifeSimulatorModal } from './components/simulation/ShelfLifeSimulatorModal';
import { ProductConfigManager } from './components/products/ProductConfigManager';
import { HandoverWorkflowModal } from './components/handover/HandoverWorkflowModal';
import { DisasterRecoveryModal } from './components/disaster/DisasterRecoveryModal';

const MainContent: React.FC = () => {
  const {
    currentScreen,
    isSimulatorOpen,
    setIsSimulatorOpen,
    activeSimulatorBatch,
    updateBatch,
    isConfigManagerOpen,
    setIsConfigManagerOpen,
    isHandoverModalOpen,
    setIsHandoverModalOpen,
    activeHandoverBatch,
    isDisasterRecoveryOpen,
    setIsDisasterRecoveryOpen
  } = useApp();

  if (currentScreen === 'splash') {
    return <SplashScreen />;
  }

  const renderScreen = () => {
    switch (currentScreen) {
      case 'dashboard':
        return <DashboardScreen />;
      case 'add_batch':
        return <AddBatchScreen />;
      case 'scanner':
        return <QRScannerScreen />;
      case 'traceability':
        return <TraceabilityTimelineScreen />;
      case 'storage_monitor':
        return <StorageMonitorScreen />;
      case 'ai_spoilage':
        return <AISpoilagePredictionScreen />;
      case 'solar_power':
        return <SolarPowerMonitorScreen />;
      case 'verify':
        return <ConsumerVerificationScreen />;
      case 'truth_guard':
        return <TruthVerificationScreen />;
      case 'alerts':
        return <AlertsScreen />;
      case 'reports':
        return <ReportsScreen />;
      default:
        return <DashboardScreen />;
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFCF8] text-[#2D3129] flex flex-col font-sans selection:bg-[#4A7C44] selection:text-white">
      <Header />
      <main className="flex-1 max-w-5xl w-full mx-auto p-3 sm:p-4 md:p-6 transition-all">
        <OfflineSyncBanner />
        {renderScreen()}
      </main>

      {/* Smart Shelf Life & Stress Simulator Modal */}
      {isSimulatorOpen && activeSimulatorBatch && (
        <ShelfLifeSimulatorModal
          batch={activeSimulatorBatch}
          isOpen={isSimulatorOpen}
          onClose={() => setIsSimulatorOpen(false)}
          onApplySimulation={(updated) => updateBatch(updated)}
        />
      )}

      {/* Product Storage Config Master Manager Modal */}
      {isConfigManagerOpen && (
        <ProductConfigManager
          isOpen={isConfigManagerOpen}
          onClose={() => setIsConfigManagerOpen(false)}
        />
      )}

      {/* Global Handover & Seal Audit Modal */}
      {isHandoverModalOpen && activeHandoverBatch && (
        <HandoverWorkflowModal
          batch={activeHandoverBatch}
          isOpen={isHandoverModalOpen}
          onClose={() => setIsHandoverModalOpen(false)}
        />
      )}

      {/* Disaster Recovery & Data Integrity Modal */}
      {isDisasterRecoveryOpen && (
        <DisasterRecoveryModal
          isOpen={isDisasterRecoveryOpen}
          onClose={() => setIsDisasterRecoveryOpen(false)}
        />
      )}

      <SimulationControls />
      <Navigation />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
