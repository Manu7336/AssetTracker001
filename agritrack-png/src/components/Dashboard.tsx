import React from "react";
import { useApp } from "../context/AppContext";
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend, 
  PieChart, 
  Pie, 
  Cell,
  LineChart,
  Line,
  CartesianGrid
} from "recharts";
import { 
  Activity, 
  TrendingUp, 
  Map, 
  Wrench, 
  Heart, 
  Truck, 
  Clock, 
  PlusCircle, 
  ArrowUpRight 
} from "lucide-react";

export const Dashboard: React.FC<{ setActiveTab: (t: string) => void }> = ({ setActiveTab }) => {
  const { farms, assets, livestock, maintenance, auditLogs } = useApp();

  // 1. Calculations
  const totalFarms = farms.length;
  const totalAssets = assets.length;
  const totalLivestock = livestock.length;
  const assetsUnderMaintenance = assets.filter(a => a.status === "Maintenance").length;
  const sickLivestockCount = livestock.filter(l => l.healthStatus === "Sick" || l.healthStatus === "Quarantined").length;

  // 2. Asset Distribution Chart Data
  const assetCategories = ["Machinery", "Vehicles", "Equipment", "Solar Systems", "Water Tanks", "Irrigation Systems", "Feed Mixers"];
  const assetChartData = assetCategories.map(cat => ({
    name: cat,
    "Qty": assets.filter(a => a.category === cat).length
  })).filter(item => item.Qty > 0);

  // 3. Livestock Distribution Chart Data
  const livestockCategories = ["Cattle", "Pigs", "Goats", "Sheep", "Poultry"];
  const COLORS = ["#047857", "#10b981", "#34d399", "#f59e0b", "#fbbf24"];
  const livestockChartData = livestockCategories.map(cat => ({
    name: cat,
    value: livestock.filter(l => l.category === cat).length
  })).filter(item => item.value > 0);

  // 4. Maintenance Trends (Grouped by month or simple cost sums)
  const maintenanceTrendsData = [
    { name: "Jan", cost: 2400 },
    { name: "Feb", cost: 1800 },
    { name: "Mar", cost: 3100 },
    { name: "Apr", cost: 4200 },
    { name: "May", cost: maintenance.reduce((sum, task) => sum + (task.cost || 0), 0) || 1200 }
  ];

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="bg-emerald-800 dark:bg-emerald-950/80 rounded-xl p-6 text-white flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-sm transition-colors">
        <div>
          <h2 className="text-xl font-bold tracking-tight">National Operations Console</h2>
          <p className="text-xs text-emerald-200 mt-1 font-mono">
            AgriTrack PNG Enterprise - Farms, Livestock & Equipment Lifecycle Audits
          </p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setActiveTab("inspections")}
            className="bg-white/10 hover:bg-white/20 text-white font-medium text-xs px-4 py-2 rounded-lg transition-all cursor-pointer font-sans"
          >
            New Inspection Report
          </button>
          <button 
            onClick={() => setActiveTab("farms")}
            className="bg-amber-500 hover:bg-amber-600 text-white font-medium text-xs px-4 py-2 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer shadow-sm font-sans"
          >
            <PlusCircle size={14} />
            <span>Map New Farm</span>
          </button>
        </div>
      </div>

      {/* Stats widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Farms */}
        <div className="bg-elegant-card border border-emerald-900/25 rounded-xl p-4 flex items-center justify-between shadow-xs transition-colors">
          <div className="space-y-1">
            <p className="text-[11px] font-mono font-semibold text-zinc-500 uppercase tracking-widest">Active Farms</p>
            <p className="text-2xl font-bold text-white">{totalFarms}</p>
            <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-0.5">
              <span>PNG Sites</span>
            </span>
          </div>
          <div className="w-10 h-10 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-lg flex items-center justify-center">
            <Map size={18} />
          </div>
        </div>

        {/* Total Assets */}
        <div className="bg-elegant-card border border-emerald-900/25 rounded-xl p-4 flex items-center justify-between shadow-xs transition-colors">
          <div className="space-y-1">
            <p className="text-[11px] font-mono font-semibold text-zinc-500 uppercase tracking-widest">Assets Guarded</p>
            <p className="text-2xl font-bold text-white">{totalAssets}</p>
            <span className="text-[10px] text-emerald-400 font-mono">Machinery & Solar</span>
          </div>
          <div className="w-10 h-10 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-lg flex items-center justify-center">
            <Truck size={18} />
          </div>
        </div>

        {/* Total Livestock */}
        <div className="bg-elegant-card border border-emerald-900/25 rounded-xl p-4 flex items-center justify-between shadow-xs transition-colors">
          <div className="space-y-1">
            <p className="text-[11px] font-mono font-semibold text-zinc-500 uppercase tracking-widest">Livestock Stock</p>
            <p className="text-2xl font-bold text-white">{totalLivestock}</p>
            <span className="text-[10px] text-emerald-400 font-mono">Brahman & Swine</span>
          </div>
          <div className="w-10 h-10 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-lg flex items-center justify-center">
            <Activity size={18} />
          </div>
        </div>

        {/* Assets in maintenance */}
        <div className="bg-elegant-card border border-emerald-900/25 rounded-xl p-4 flex items-center justify-between shadow-xs transition-colors">
          <div className="space-y-1">
            <p className="text-[11px] font-mono font-semibold text-zinc-500 uppercase tracking-widest">Maintenance Tasks</p>
            <p className={`text-2xl font-bold ${assetsUnderMaintenance > 0 ? "text-amber-500" : "text-white"}`}>
              {assetsUnderMaintenance}
            </p>
            <span className="text-[10px] text-amber-400 font-mono">Currently Unfit</span>
          </div>
          <div className="w-10 h-10 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-lg flex items-center justify-center">
            <Wrench size={18} />
          </div>
        </div>

        {/* Sick livestock */}
        <div className="bg-elegant-card border border-emerald-900/25 rounded-xl p-4 flex items-center justify-between shadow-xs transition-colors">
          <div className="space-y-1">
            <p className="text-[11px] font-mono font-semibold text-zinc-500 uppercase tracking-widest">Health Quarantines</p>
            <p className={`text-2xl font-bold ${sickLivestockCount > 0 ? "text-red-500 font-extrabold animate-pulse" : "text-white"}`}>
              {sickLivestockCount}
            </p>
            <span className="text-[10px] text-red-400 font-mono">Urgent Treatment</span>
          </div>
          <div className="w-10 h-10 bg-red-500/10 text-red-400 border border-red-500/20 rounded-lg flex items-center justify-center">
            <Heart size={18} />
          </div>
        </div>
      </div>

      {totalFarms === 0 ? (
        /* Empty dashboard state */
        <div className="bg-elegant-card border border-dashed border-emerald-900/30 rounded-xl p-12 text-center transition-colors">
          <div className="w-16 h-16 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
            🌾
          </div>
          <h3 className="text-base font-semibold text-white">Welcome to Your Agriculture Command Center</h3>
          <p className="text-xs text-zinc-400 mt-2 max-w-sm mx-auto leading-relaxed">
            There are currently no active farm sites mapped. Click <strong className="text-emerald-400">Load Demo Data</strong> on the top bar or mapping module to populate full Papua New Guinea cocoa, coffee and cattle records.
          </p>
          <div className="mt-6">
            <button 
              onClick={() => setActiveTab("farms")}
              className="bg-emerald-800 hover:bg-emerald-900 text-white font-medium text-xs px-5 py-2.5 rounded-lg transition-all cursor-pointer shadow-sm font-sans"
            >
              Start Mapping Farms
            </button>
          </div>
        </div>
      ) : (
        /* Rich Data dashboard content */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Chart 1: Asset distribution by Category */}
          <div className="bg-elegant-card border border-emerald-900/25 rounded-xl p-5 shadow-xs lg:col-span-2 transition-colors">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xs font-mono font-bold tracking-widest text-zinc-500 uppercase">Asset Register Allocation</h3>
              <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                <TrendingUp size={12} />
                <span>By Category</span>
              </span>
            </div>
            
            {assetChartData.length === 0 ? (
              <div className="h-64 flex items-center justify-center font-mono text-xs text-zinc-500">
                No asset registers assigned yet.
              </div>
            ) : (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={assetChartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#10b981" opacity={0.1} />
                    <XAxis dataKey="name" fontSize={10} fontStyle="italic" stroke="#a1a1aa" tickLine={false} />
                    <YAxis fontSize={10} stroke="#a1a1aa" tickLine={false} />
                    <Tooltip cursor={{ fill: "rgba(16, 185, 129, 0.05)" }} />
                    <Bar dataKey="Qty" fill="#10b981" radius={[4, 4, 0, 0]} barSize={35} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Chart 2: Livestock Herds */}
          <div className="bg-elegant-card border border-emerald-900/25 rounded-xl p-5 shadow-xs transition-colors">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xs font-mono font-bold tracking-widest text-zinc-500 uppercase">Livestock Distribution</h3>
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                Active Head count: {totalLivestock}
              </span>
            </div>

            {livestockChartData.length === 0 ? (
              <div className="h-64 flex items-center justify-center font-mono text-xs text-zinc-500">
                No livestock registered yet.
              </div>
            ) : (
              <div className="h-64 relative flex flex-col justify-between">
                <div className="h-44">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={livestockChartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={75}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {livestockChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                {/* Custom Legend */}
                <div className="grid grid-cols-2 gap-2 text-[10px] font-mono mt-2">
                  {livestockChartData.map((entry, id) => (
                    <div key={entry.name} className="flex items-center gap-1.5 text-zinc-400">
                      <div className="w-2.5 h-2.5 rounded-xs" style={{ backgroundColor: COLORS[id % COLORS.length] }} />
                      <span>{entry.name}: {entry.value} pcs</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Chart 3: Maintenance Expenditure & Cost Analysis */}
          <div className="bg-elegant-card border border-emerald-900/25 rounded-xl p-5 shadow-xs transition-colors">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xs font-mono font-bold tracking-widest text-zinc-500 uppercase">Repair & Service Expenses</h3>
              <span className="text-[10px] font-mono text-amber-400 bg-amber-500/5 border border-amber-500/20 px-2 py-0.5 rounded-full">
                Currency PGK (Kina)
              </span>
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={maintenanceTrendsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#10b981" opacity={0.1} />
                  <XAxis dataKey="name" fontSize={10} stroke="#a1a1aa" tickLine={false} />
                  <YAxis fontSize={10} stroke="#a1a1aa" tickLine={false} />
                  <Tooltip />
                  <Line type="monotone" dataKey="cost" stroke="#f59e0b" strokeWidth={3} activeDot={{ r: 6 }} dot={{ stroke: "#f59e0b", strokeWidth: 2, r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent Operations Log Activity */}
          <div className="bg-elegant-card border border-emerald-900/25 rounded-xl p-5 shadow-xs lg:col-span-2 transition-colors">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xs font-mono font-bold tracking-widest text-zinc-500 uppercase">Recent System Activity Logs</h3>
              <button 
                onClick={() => setActiveTab("audit")}
                className="text-emerald-400 hover:underline text-xs flex items-center gap-1 cursor-pointer"
              >
                <span>Audit Logs Trail</span>
                <ArrowUpRight size={14} />
              </button>
            </div>
            
            {auditLogs.length === 0 ? (
              <div className="py-12 text-center font-mono text-xs text-zinc-550">
                No active events logged yet.
              </div>
            ) : (
              <div className="divide-y divide-emerald-900/10 max-h-[294px] overflow-y-auto pr-2 space-y-1">
                {auditLogs.slice(0, 5).map((log) => (
                  <div key={log.id} className="py-2.5 flex items-start gap-3 justify-between">
                    <div className="flex items-start gap-2 max-w-md">
                      <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0" />
                      <div className="space-y-0.5">
                        <span className="text-xs font-semibold text-white block">
                          {log.userName} — {log.action}
                        </span>
                        <p className="text-[11px] text-zinc-455 truncate ...">
                          {log.details}
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-zinc-500 flex-shrink-0">
                      {new Date(log.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
