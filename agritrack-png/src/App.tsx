import React, { useState, useEffect } from "react";
import { AppProvider, useApp } from "./context/AppContext";
import { Header } from "./components/Header";
import { Sidebar } from "./components/Sidebar";
import { Dashboard } from "./components/Dashboard";
import { FarmManagement } from "./components/FarmManagement";
import { AssetManagement } from "./components/AssetManagement";
import { LivestockManagement } from "./components/LivestockManagement";
import { MaintenanceModule } from "./components/MaintenanceModule";
import { InspectionModule } from "./components/InspectionModule";
import { ReportsModule } from "./components/ReportsModule";
import { AuthScreen } from "./components/AuthScreen";
import { CropHealthTracker } from "./components/CropHealthTracker";
import { History, ShieldAlert, Wifi, FileText } from "lucide-react";

const MainAppContent: React.FC = () => {
  const { user, loading, isOnline, auditLogs, profile } = useApp();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Automatically scroll viewport to top when selecting a new tab to fully show content
  useEffect(() => {
    const viewport = document.getElementById("main-viewport");
    if (viewport) {
      viewport.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [activeTab]);

  // 1. Loading Splash
  if (loading) {
    return (
      <div className="min-h-screen bg-elegant-bg flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded-xl flex items-center justify-center animate-pulse">
          🌾
        </div>
        <div className="text-center">
          <p className="text-xs font-mono font-bold tracking-widest text-emerald-400">AGRITRACK PNG</p>
          <p className="text-[10px] text-zinc-500 font-mono mt-1">Booting secure geospatial farm database caches...</p>
        </div>
      </div>
    );
  }

  // 2. Auth splash if user not detected
  if (!user || !profile) {
    return <AuthScreen />;
  }

  // 3. Authenticated system workspace
  return (
    <div className="flex bg-elegant-bg text-slate-200 min-h-screen transition-colors duration-200">
      
      {/* Dynamic Navigation slider */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        isOpen={sidebarOpen} 
        setIsOpen={setSidebarOpen} 
      />

      {/* Main viewport */}
      <div id="main-viewport" className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto scroll-smooth">
        <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
        
        {/* Working sub-views */}
        <main className="p-4 sm:p-6 flex-1 max-w-7xl w-full mx-auto pb-16">
          {activeTab === "dashboard" && <Dashboard setActiveTab={setActiveTab} />}
          {activeTab === "farms" && <FarmManagement />}
          {activeTab === "assets" && <AssetManagement />}
          {activeTab === "livestock" && <LivestockManagement />}
          {activeTab === "crophealth" && <CropHealthTracker />}
          {activeTab === "maintenance" && <MaintenanceModule />}
          {activeTab === "inspections" && <InspectionModule />}
          {activeTab === "reports" && <ReportsModule />}
          
          {/* Audit Logs tab */}
          {activeTab === "audit" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center bg-elegant-card px-5 py-4 border border-emerald-900/20 rounded-xl shadow-xs transition-colors">
                <div>
                  <h3 className="text-base font-bold text-white font-sans">Corporate Security Audit Logs ({auditLogs.length})</h3>
                  <p className="text-xs text-zinc-400 font-mono mt-0.5">Persistent records of all on-field dockets, updates, and GPS transactions.</p>
                </div>
                <History size={16} className="text-emerald-500/80" />
              </div>

              <div className="bg-elegant-card border border-emerald-900/20 rounded-xl overflow-hidden transition-colors shadow-xs">
                <div className="max-h-[500px] overflow-y-auto divide-y divide-emerald-900/10">
                  {auditLogs.length === 0 ? (
                    <div className="text-center py-16 text-xs text-zinc-500 font-mono">
                      No system operations logged yet. Perform additions, updates or inspection submissions.
                    </div>
                  ) : (
                    auditLogs.map((log) => (
                      <div key={log.id} className="p-4 hover:bg-elegant-panel text-xs flex justify-between gap-4 transition-colors">
                        <div className="space-y-1">
                          <p className="font-semibold text-white">{log.action}</p>
                          <p className="text-[11px] text-zinc-400 leading-normal font-sans">{log.details}</p>
                          <p className="text-[10px] text-zinc-500 font-mono flex items-center gap-1 pt-1">
                            <span>User UID: {log.userId}</span>
                            <span>•</span>
                            <span>Email: {log.userEmail}</span>
                          </p>
                        </div>
                        <span className="text-[10px] text-zinc-500 font-mono text-right whitespace-nowrap">
                          {new Date(log.timestamp).toLocaleString()}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainAppContent />
    </AppProvider>
  );
}
