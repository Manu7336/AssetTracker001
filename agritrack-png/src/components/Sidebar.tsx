import React from "react";
import prLogo from "@/images/pr.png";
import { 
  BarChart2, 
  MapPin, 
  Box, 
  Database, // for livestock / catalog
  Wrench, 
  ClipboardCheck, 
  FileText, 
  History,
  Menu,
  X,
  Sprout
} from "lucide-react";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, isOpen, setIsOpen }) => {
  // Navigation tabs config list
  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: BarChart2 },
    { id: "farms", label: "Farms & Mapping", icon: MapPin },
    { id: "assets", label: "Asset Registry", icon: Box },
    { id: "livestock", label: "Livestock Tracker", icon: Database },
    { id: "crophealth", label: "Crops & Pests Tracker", icon: Sprout },
    { id: "maintenance", label: "Maintenance", icon: Wrench },
    { id: "inspections", label: "Staff Inspections", icon: ClipboardCheck },
    { id: "reports", label: "Reports & Auditing", icon: FileText },
    { id: "audit", label: "System Audit Logs", icon: History },
  ];

  return (
    <>
      {/* Mobile background backdrop overlay */}
      {isOpen && (
        <div 
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 bg-black/65 z-30 md:hidden transition-all duration-300 animate-in fade-in"
        />
      )}

      {/* Sidebar navigation */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-64 bg-elegant-card text-slate-200 border-r border-emerald-900/30 flex flex-col justify-between 
        transform transition-transform duration-300 ease-in-out md:translate-x-0 md:static md:h-screen
        ${isOpen ? "translate-x-0" : "-translate-x-full"}
      `}>
        <div>
          {/* Header */}
          <div className="h-16 flex items-center px-6 border-b border-emerald-900/35 justify-between">
            <div className="flex items-center gap-2.5">
              <img 
                src={prLogo} 
                alt="AgriTrack Logo" 
                className="w-8 h-8 object-contain rounded-lg border border-emerald-900/30 bg-emerald-50/10 p-0.5 shrink-0"
                referrerPolicy="no-referrer"
              />
              <div className="flex flex-col">
                <span className="font-sans text-sm text-white font-bold tracking-tight uppercase">AGRITRACK <span className="text-emerald-500">PNG</span></span>
                <span className="text-[10px] text-zinc-500 font-mono tracking-wider uppercase -mt-0.5">Geospatial Portal</span>
              </div>
            </div>
          </div>

          {/* Links */}
          <nav className="p-4 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setIsOpen(false); // Close slider in mobile
                  }}
                  id={`nav-tab-${item.id}`}
                  className={`
                    w-full flex items-center gap-3.5 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 cursor-pointer
                    ${isActive 
                      ? "bg-emerald-500/10 text-emerald-400 border-l-2 border-emerald-500"
                      : "text-slate-400 hover:bg-white/5 hover:text-white"
                    }
                  `}
                >
                  <Icon size={17} className={isActive ? "text-emerald-400" : "text-slate-400"} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-emerald-900/25 bg-elegant-card">
          <div className="flex flex-col gap-1 text-[10px] font-mono text-zinc-500">
            <span>Server Native Environment</span>
            <span>Version: 3.2.0 (Stable)</span>
            <span>Region: asia-east1</span>
          </div>
        </div>
      </aside>
    </>
  );
};
