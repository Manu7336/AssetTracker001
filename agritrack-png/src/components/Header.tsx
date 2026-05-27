import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { Bell, Wifi, WifiOff, RefreshCw, LogOut, ShieldAlert, User, Database, Menu } from "lucide-react";

interface HeaderProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

export const Header: React.FC<HeaderProps> = ({ sidebarOpen, setSidebarOpen }) => {
  const { profile, organization, isOnline, notifications, markNotificationRead, addDemoData, farms, logout } = useApp();
  const [showNotif, setShowNotif] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <header className="h-16 bg-elegant-card border-b border-emerald-900/30 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-40 transition-colors">
      <div className="flex items-center gap-2.5">
        {/* Mobile menu trigger */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="md:hidden p-2 -ml-1 rounded-lg hover:bg-white/5 text-slate-300 transition-all cursor-pointer flex items-center justify-center shrink-0"
          title="Toggle Navigation Menu"
        >
          <Menu size={20} />
        </button>

        <div className="flex flex-col min-w-0">
          <span className="text-xs font-mono text-emerald-400 font-bold tracking-wider uppercase truncate">
            {organization?.name || "AgriTrack PNG"}
          </span>
          <h1 className="text-xs sm:text-sm font-semibold text-white truncate">
            Papua New Guinea Operations
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Connection status */}
        <div 
          className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono ${
            isOnline 
              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
              : "bg-red-500/10 text-red-400 border border-red-500/20 animate-pulse"
          }`}
          title={isOnline ? "All records synchronized with cloud" : "No network connection. Operating in cache mode."}
        >
          {isOnline ? <Wifi size={13} className="text-emerald-400" /> : <WifiOff size={13} className="text-red-400" />}
          <span>{isOnline ? "Online" : "Offline"}</span>
        </div>

        {/* Demo data injector (only show if no farms exist) */}
        {profile?.role === "Admin" && farms.length === 0 && (
          <button
            onClick={() => {
              addDemoData();
            }}
            id="inject-demo-btn"
            className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-black font-semibold font-mono text-xs px-3 py-1.5 rounded-lg transition-all shadow-sm cursor-pointer"
            title="Inject real-life demo data for Markham, Wahgi & Kokopo"
          >
            <Database size={13} />
            <span>Load Demo Data</span>
          </button>
        )}

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowNotif(!showNotif)}
            className="p-2 rounded-lg hover:bg-white/5 text-slate-300 relative transition-all cursor-pointer"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center animate-bounce">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotif && (
            <div className="absolute right-0 mt-2 w-80 bg-elegant-card border border-emerald-900/30 rounded-xl shadow-xl py-2 z-50 animate-in fade-in slide-in-from-top-2 max-h-96 overflow-y-auto">
              <div className="px-4 py-2 border-b border-emerald-900/20 flex justify-between items-center bg-elegant-panel">
                <span className="text-xs font-bold text-white">Operational Alerts</span>
                {unreadCount > 0 && (
                  <span className="text-[10px] font-mono bg-red-500/10 text-red-400 px-2 py-0.5 rounded-full">
                    {unreadCount} new
                  </span>
                )}
              </div>
              
              {notifications.length === 0 ? (
                <div className="px-4 py-6 text-center text-xs text-zinc-500 font-mono">
                  No active health or service alerts.
                </div>
              ) : (
                notifications.map((n) => (
                  <div 
                    key={n.id} 
                    className={`px-4 py-3 border-b border-emerald-900/10 text-xs transition-all relative ${
                      n.read ? "opacity-60" : "bg-emerald-500/5"
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <div className="mt-0.5">
                        {n.type === "health" ? (
                          <ShieldAlert size={14} className="text-red-500" />
                        ) : n.type === "sync" ? (
                          <RefreshCw size={14} className="text-emerald-450" />
                        ) : (
                          <Bell size={14} className="text-blue-405" />
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="font-semibold text-white">{n.title}</p>
                        <p className="text-zinc-400 mt-0.5 leading-relaxed">{n.message}</p>
                        <span className="text-[10px] text-zinc-500 font-mono block mt-1">
                          {new Date(n.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      {!n.read && (
                        <button 
                          onClick={() => markNotificationRead(n.id)}
                          className="text-[10px] font-mono text-emerald-450 hover:underline cursor-pointer ml-1"
                        >
                          Dismiss
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* User profile details */}
        <div className="flex items-center gap-3 border-l border-emerald-900/30 pl-4">
          <div className="flex flex-col text-right hidden sm:flex">
            <span className="text-xs font-semibold text-slate-200">
              {profile?.name || "Farm Officer"}
            </span>
            <span className="text-[10px] font-mono bg-emerald-500/10 text-emerald-405 px-2 py-0.5 rounded-full inline-block self-end font-bold mt-0.5 border border-emerald-500/20">
              {profile?.role || "Staff"}
            </span>
          </div>
          <div className="w-9 h-9 bg-emerald-950 text-emerald-400 border border-emerald-500/30 rounded-lg flex items-center justify-center font-bold text-sm uppercase shadow-sm">
            {profile?.name ? profile.name.slice(0, 2) : <User size={16} />}
          </div>
          
          <button
            onClick={logout}
            id="logout-btn"
            className="p-2 rounded-lg hover:bg-red-500/10 text-red-400 transition-all cursor-pointer"
            title="Log out of AgriTrack PNG"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </header>
  );
};
