import React, { useState, useEffect } from 'react';
import { ViewState, SensorData, WasteLog } from './types';
import { Navigation } from './components/Navigation';
import { Onboarding } from './components/Onboarding';
import { Dashboard } from './components/Dashboard';
import { SensorView } from './components/SensorView';
import { WasteInput } from './components/WasteInput';
import { AiAdvisor } from './components/AiAdvisor';
import { Analytics } from './components/Analytics';

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>(ViewState.ONBOARDING);
  const [selectedLog, setSelectedLog] = useState<WasteLog | null>(null);
  
  // Mock Real-time Data State
  const [sensorData, setSensorData] = useState<SensorData>({
    temperature: 45.2,
    moisture: 58,
    ph: 6.8,
    gas: 120,
    timestamp: new Date().toISOString()
  });

  // Mock Waste Logs History
  const [wasteLogs, setWasteLogs] = useState<WasteLog[]>([
    {
      id: '1',
      type: 'green',
      weight: 1.2,
      date: new Date(Date.now() - 3600000 * 2).toISOString(), // 2 hours ago
      notes: 'Sisa sayuran dan kulit buah pagi ini.',
    }
  ]);

  // Mock History Data for Charts
  const historyData = Array.from({ length: 24 }, (_, i) => ({
    time: `${i}:00`,
    value: 40 + Math.random() * 15
  }));

  // Simulate Sensor Fluctuations
  useEffect(() => {
    const interval = setInterval(() => {
      setSensorData(prev => ({
        ...prev,
        temperature: parseFloat((prev.temperature + (Math.random() - 0.5)).toFixed(1)),
        moisture: Math.min(100, Math.max(0, Math.floor(prev.moisture + (Math.random() * 2 - 1)))),
        gas: Math.floor(prev.gas + (Math.random() * 10 - 5)),
        timestamp: new Date().toISOString()
      }));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleOnboardingComplete = () => {
    setView(ViewState.DASHBOARD);
  };

  const handleSaveWasteLog = (logData: Omit<WasteLog, 'id' | 'date'>) => {
    const newLog: WasteLog = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      ...logData
    };
    
    // Add new log to top of list
    setWasteLogs(prev => [newLog, ...prev]);
    
    // Navigate back to dashboard to show the input
    setView(ViewState.DASHBOARD);
  };

  const handleDeleteWasteLog = (id: string) => {
    setWasteLogs(prev => prev.filter(log => log.id !== id));
  };

  const handleLogClick = (log: WasteLog) => {
    setSelectedLog(log);
    setView(ViewState.AI_ADVISOR);
  };

  const renderContent = () => {
    switch (view) {
      case ViewState.ONBOARDING:
        return <Onboarding onComplete={handleOnboardingComplete} />;
      case ViewState.DASHBOARD:
        return (
          <Dashboard 
            sensors={sensorData} 
            weather="Hujan Ringan" 
            aiStatus={null} 
            recentLogs={wasteLogs}
            onLogClick={handleLogClick}
            onDeleteLog={handleDeleteWasteLog}
          />
        );
      case ViewState.SENSORS:
        return <SensorView data={sensorData} history={historyData} />;
      case ViewState.INPUT:
        return <WasteInput onSave={handleSaveWasteLog} />;
      case ViewState.AI_ADVISOR:
        // Passed recentLogs to allow chat context about inputs, and selectedLog for Engineering Advisor
        return (
          <AiAdvisor 
            sensorData={sensorData} 
            weather="Hujan Ringan (24°C)" 
            recentLogs={wasteLogs} 
            selectedLog={selectedLog}
          />
        );
      case ViewState.ANALYTICS:
        return <Analytics />;
      default:
        return (
          <Dashboard 
            sensors={sensorData} 
            weather="Cerah Berawan" 
            aiStatus={null} 
            recentLogs={wasteLogs}
            onLogClick={handleLogClick}
            onDeleteLog={handleDeleteWasteLog}
          />
        );
    }
  };

  if (view === ViewState.ONBOARDING) {
    return renderContent();
  }

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 font-sans mx-auto max-w-md shadow-2xl overflow-hidden relative">
      <main className="p-6 h-screen overflow-y-auto">
        {renderContent()}
      </main>
      <Navigation currentView={view} onNavigate={setView} />
    </div>
  );
};

export default App;