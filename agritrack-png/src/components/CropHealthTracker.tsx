import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid,
  BarChart,
  Bar,
  Legend
} from "recharts";
import { 
  Bug, 
  Sprout, 
  TrendingUp, 
  Clipboard, 
  PlusCircle, 
  Trash2, 
  Sparkles, 
  Cpu, 
  ArrowRight, 
  CheckCircle, 
  AlertTriangle,
  Flame,
  Wrench,
  Search,
  Filter
} from "lucide-react";

interface MonthlyProgress {
  month: string;
  severity: number; // 0 to 100%
  status: "Expanding" | "Contained" | "Recovered" | "Slight Spraying";
  notes: string;
}

interface CropPestReport {
  id: string;
  cropName: "Sweet Potato (Kaukau)" | "Rice" | "Cocoa" | "Taro" | "Garden Vegetables" | string;
  pestName: string;
  farmId: string;
  blockName: string;
  createdAt: string;
  history: MonthlyProgress[];
}

interface CropCycleAsset {
  id: string;
  name: string; // e.g., "Kaukau Plot Delta"
  cropType: string; // "Sweet Potato", "Rice", "Cocoa", "Taro"
  farmId: string;
  pairedAssetId: string; // associated equipment or irrigation system
  stage: "Land Preparation" | "Sowing / Planting" | "Vegetative" | "Flowering" | "Maturity" | "Harvesting";
  sowedDate: string;
  estimatedHarvest: string;
  targetYieldKg: number;
}

export const CropHealthTracker: React.FC = () => {
  const { farms, assets, logActivity } = useApp();

  // 1. STATE LOADED FROM LOCALSTORAGE
  const [pestReports, setPestReports] = useState<CropPestReport[]>([]);
  const [cropCycles, setCropCycles] = useState<CropCycleAsset[]>([]);
  const [selectedReportId, setSelectedReportId] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [cropFilter, setCropFilter] = useState("all");

  // Report Form states
  const [showAddReportModal, setShowAddReportModal] = useState(false);
  const [newCropName, setNewCropName] = useState("Sweet Potato (Kaukau)");
  const [newPestName, setNewPestName] = useState("");
  const [newFarmId, setNewFarmId] = useState("");
  const [newBlockName, setNewBlockName] = useState("");
  const [initialMonth, setInitialMonth] = useState("May 2026");
  const [initialSeverity, setInitialSeverity] = useState(40);
  const [initialStatus, setInitialStatus] = useState<"Expanding" | "Contained" | "Recovered" | "Slight Spraying">("Expanding");
  const [initialNotes, setInitialNotes] = useState("");

  // Add Progress Point states
  const [addMonth, setAddMonth] = useState("June 2026");
  const [addSeverity, setAddSeverity] = useState(25);
  const [addStatus, setAddStatus] = useState<"Expanding" | "Contained" | "Recovered" | "Slight Spraying">("Contained");
  const [addNotes, setAddNotes] = useState("");

  // Cycle Form states
  const [showAddCycleModal, setShowAddCycleModal] = useState(false);
  const [cycleCropType, setCycleCropType] = useState("Sweet Potato");
  const [cycleName, setCycleName] = useState("");
  const [cycleFarmId, setCycleFarmId] = useState("");
  const [cyclePairedAssetId, setCyclePairedAssetId] = useState("");
  const [cycleStage, setCycleStage] = useState<"Land Preparation" | "Sowing / Planting" | "Vegetative" | "Flowering" | "Maturity" | "Harvesting">("Land Preparation");
  const [cycleYield, setCycleYield] = useState(1500);

  // Load state on mount
  useEffect(() => {
    // Sync default demo reports if none exists
    const storedPests = localStorage.getItem("agritrack_guest_pest_reports2");
    if (storedPests) {
      const parsed = JSON.parse(storedPests);
      setPestReports(parsed);
      if (parsed.length > 0) setSelectedReportId(parsed[0].id);
    } else {
      const defaultPests: CropPestReport[] = [
        {
          id: "pest_1",
          cropName: "Sweet Potato (Kaukau)",
          pestName: "Sweetpotato Weevil (Cylas formicarius)",
          farmId: farms[0]?.id || "farm_1",
          blockName: "Highland Slope Block A",
          createdAt: "2026-03-01T04:00:00Z",
          history: [
            { month: "March", severity: 45, status: "Expanding", notes: "Weevil infestation noticed post-dry spell in sweet potato tubers." },
            { month: "April", severity: 60, status: "Expanding", notes: "Spread across northern slope. Initiated neem spray treatments." },
            { month: "May", severity: 25, status: "Contained", notes: "Targeted localized spraying successfully contained further spread." }
          ]
        },
        {
          id: "pest_2",
          cropName: "Rice",
          pestName: "Brown Plant Hopper",
          farmId: farms[1]?.id || "farm_2",
          blockName: "Wahgi Paddy Fields",
          createdAt: "2026-04-01T05:00:00Z",
          history: [
            { month: "April", severity: 20, status: "Slight Spraying", notes: "Early detection of hoppers." },
            { month: "May", severity: 10, status: "Recovered", notes: "Water depth alignment terminated pests naturally." }
          ]
        },
        {
          id: "pest_3",
          cropName: "Cocoa",
          pestName: "Cocoa Pod Borer (Conopomorpha cramerella)",
          farmId: farms[2]?.id || "farm_3",
          blockName: "Kokopo Coastal Flat",
          createdAt: "2026-03-15T02:00:00Z",
          history: [
            { month: "March", severity: 50, status: "Expanding", notes: "Borer caterpillars boring cocoa pods. Sanitation actions taken." },
            { month: "April", severity: 50, status: "Slight Spraying", notes: "Targeted pod sleeving and pesticide pruning applied." },
            { month: "May", severity: 15, status: "Recovered", notes: "Almost 85% of cocoa plots cleared of active larvae." }
          ]
        }
      ];
      setPestReports(defaultPests);
      localStorage.setItem("agritrack_guest_pest_reports2", JSON.stringify(defaultPests));
      if (defaultPests.length > 0) setSelectedReportId(defaultPests[0].id);
    }

    const storedCycles = localStorage.getItem("agritrack_guest_crop_cycles2");
    if (storedCycles) {
      setCropCycles(JSON.parse(storedCycles));
    } else {
      const defaultCycles: CropCycleAsset[] = [
        {
          id: "cycle_1",
          name: "Markham Sweet Potato Field",
          cropType: "Sweet Potato",
          farmId: farms[0]?.id || "farm_1",
          pairedAssetId: assets.find(a => a.category === "Irrigation Systems")?.id || "asset_2",
          stage: "Vegetative",
          sowedDate: "2026-04-10",
          estimatedHarvest: "2026-09-15",
          targetYieldKg: 4500
        },
        {
          id: "cycle_2",
          name: "Wahgi Lowland Upland Rice",
          cropType: "Rice",
          farmId: farms[1]?.id || "farm_2",
          pairedAssetId: assets.find(a => a.category === "Water Tanks")?.id || "",
          stage: "Flowering",
          sowedDate: "2026-03-01",
          estimatedHarvest: "2026-07-20",
          targetYieldKg: 6200
        },
        {
          id: "cycle_3",
          name: "Kokopo Trial Sweet Potato Paddock",
          cropType: "Sweet Potato",
          farmId: farms[2]?.id || "farm_3",
          pairedAssetId: "",
          stage: "Sowing / Planting",
          sowedDate: "2026-05-12",
          estimatedHarvest: "2026-10-10",
          targetYieldKg: 1800
        }
      ];
      setCropCycles(defaultCycles);
      localStorage.setItem("agritrack_guest_crop_cycles2", JSON.stringify(defaultCycles));
    }
  }, [farms, assets]);

  // Saving function
  const savePests = (updated: CropPestReport[]) => {
    setPestReports(updated);
    localStorage.setItem("agritrack_guest_pest_reports2", JSON.stringify(updated));
  };

  const saveCycles = (updated: CropCycleAsset[]) => {
    setCropCycles(updated);
    localStorage.setItem("agritrack_guest_crop_cycles2", JSON.stringify(updated));
  };

  // Add a new plant pest report
  const handleAddReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPestName || !newFarmId) return;

    const newReport: CropPestReport = {
      id: "pest_" + Math.random().toString(36).substring(2, 9),
      cropName: newCropName,
      pestName: newPestName,
      farmId: newFarmId,
      blockName: newBlockName || "Paddock Crop Block Alpha",
      createdAt: new Date().toISOString(),
      history: [
        {
          month: initialMonth,
          severity: Number(initialSeverity),
          status: initialStatus,
          notes: initialNotes || "Initial report logged."
        }
      ]
    };

    const updated = [...pestReports, newReport];
    savePests(updated);
    setSelectedReportId(newReport.id);
    setShowAddReportModal(false);

    // Reset Form
    setNewPestName("");
    setNewBlockName("");
    setInitialNotes("");

    await logActivity("Pest Registered", `Logged monthly progress report for ${newPestName} affecting ${newCropName}.`);
  };

  // Add monthly progress entry to current pest report
  const handleAddMonthlyStagePoint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReportId) return;

    const report = pestReports.find(r => r.id === selectedReportId);
    if (!report) return;

    const newPoint: MonthlyProgress = {
      month: addMonth,
      severity: Number(addSeverity),
      status: addStatus,
      notes: addNotes || "Monthly observation update logged."
    };

    const updated = pestReports.map(r => {
      if (r.id === selectedReportId) {
        return {
          ...r,
          history: [...r.history, newPoint]
        };
      }
      return r;
    });

    savePests(updated);
    setAddNotes("");
    await logActivity("Pest Progress Added", `Added monthly check-in for ${report.pestName}: ${addMonth} (${addSeverity}% severity).`);
  };

  // Remove a pest report
  const handleRemoveReport = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this plant disease report dossier?")) {
      const updated = pestReports.filter(r => r.id !== id);
      savePests(updated);
      if (selectedReportId === id && updated.length > 0) {
        setSelectedReportId(updated[0].id);
      }
      await logActivity("Pest Record Deleted", `Removed pest report dossier ID: ${id}`);
    }
  };

  // Move Crop Stage Forward/Backward
  const handleMoveCropStage = async (id: string, direction: "next" | "prev") => {
    const stages: Array<CropCycleAsset["stage"]> = [
      "Land Preparation",
      "Sowing / Planting",
      "Vegetative",
      "Flowering",
      "Maturity",
      "Harvesting"
    ];

    const updated = cropCycles.map(cycle => {
      if (cycle.id === id) {
        const currentIndex = stages.indexOf(cycle.stage);
        let newIndex = currentIndex;
        if (direction === "next" && currentIndex < stages.length - 1) {
          newIndex = currentIndex + 1;
        } else if (direction === "prev" && currentIndex > 0) {
          newIndex = currentIndex - 1;
        }
        return {
          ...cycle,
          stage: stages[newIndex]
        };
      }
      return cycle;
    });

    saveCycles(updated);
    const affected = cropCycles.find(c => c.id === id);
    if (affected) {
      await logActivity("Crop Cycle Shifted", `Adjusted ${affected.name} growing stage to: ${stages[Math.min(Math.max(stages.indexOf(affected.stage) + (direction === "next" ? 1 : -1), 0), stages.length - 1)]}.`);
    }
  };

  // Add crop cycle setup
  const handleAddCycle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cycleName || !cycleFarmId) return;

    const newCycle: CropCycleAsset = {
      id: "cycle_" + Math.random().toString(36).substring(2, 9),
      name: cycleName,
      cropType: cycleCropType,
      farmId: cycleFarmId,
      pairedAssetId: cyclePairedAssetId,
      stage: cycleStage,
      sowedDate: new Date().toISOString().split("T")[0],
      estimatedHarvest: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000).toISOString().split("T")[0], // default 120 days cycle
      targetYieldKg: Number(cycleYield)
    };

    const updated = [...cropCycles, newCycle];
    saveCycles(updated);
    setShowAddCycleModal(false);
    setCycleName("");
    await logActivity("Added Crop Stage Cycle", `Registered custom crop asset cycle for ${cycleName} (${cycleCropType}).`);
  };

  // Delete cycle
  const handleDeleteCycle = async (id: string) => {
    if (window.confirm("Are you sure you want to terminate this crops growth tracker?")) {
      const updated = cropCycles.filter(c => c.id !== id);
      saveCycles(updated);
      await logActivity("Deleted Crop Cycle", `Removed growth tracking metrics on ID: ${id}`);
    }
  };

  // Filter calculations
  const filteredReports = pestReports.filter(report => {
    const matchesSearch = report.pestName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          report.cropName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          report.blockName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCrop = cropFilter === "all" || report.cropName === cropFilter;
    return matchesSearch && matchesCrop;
  });

  const selectedReport = pestReports.find(r => r.id === selectedReportId);

  // Growth Stage Helper info
  const getStageColorPercentage = (stage: string) => {
    switch (stage) {
      case "Land Preparation": return 15;
      case "Sowing / Planting": return 30;
      case "Vegetative": return 50;
      case "Flowering": return 70;
      case "Maturity": return 90;
      case "Harvesting": return 100;
      default: return 0;
    }
  };

  // Selected report chart data format
  const chartData = selectedReport?.history.map(point => ({
    Month: point.month,
    "Severity %": point.severity,
  })) || [];

  return (
    <div className="space-y-6">
      {/* Upper info panel */}
      <div className="bg-emerald-800 dark:bg-emerald-950/80 rounded-xl p-6 text-white flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-colors">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-300">
              <Sprout size={18} />
            </span>
            <span className="text-xs font-mono text-emerald-200 tracking-wider font-bold">AGRITRACK CROP MONITORING</span>
          </div>
          <h2 className="text-xl font-bold tracking-tight mt-1">PNG Plant Pathology & Growing Cycles</h2>
          <p className="text-xs text-emerald-200 mt-1 font-mono">
            Ecosystem diagnostics for Highland Kaukau, Morobe Rice paddies, and New Britain cacao estates.
          </p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setShowAddReportModal(true)}
            className="bg-white/10 hover:bg-white/20 text-white font-medium text-xs px-3.5 py-2 rounded-lg transition-all cursor-pointer flex items-center gap-1.5"
          >
            <Bug size={14} className="text-emerald-300" />
            <span>Report Plant Disease</span>
          </button>
          <button 
            onClick={() => setShowAddCycleModal(true)}
            className="bg-amber-500 hover:bg-amber-600 text-white font-medium text-xs px-3.5 py-2 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <PlusCircle size={14} />
            <span>Track Crop Growing Asset</span>
          </button>
        </div>
      </div>

      {/* Main split dashboard view */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* LEFT COLUMN: Pest & Disease dossier list + Visual Progression Charts */}
        <div className="xl:col-span-2 space-y-6">
          
          <div className="bg-elegant-card border border-emerald-950/30 rounded-xl p-4 sm:p-5 shadow-xs">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 border-b border-emerald-900/15 mb-4">
              <div>
                <h3 className="text-sm font-bold text-white font-sans flex items-center gap-2">
                  <Bug size={16} className="text-emerald-400" />
                  <span>Monthly Pest &amp; Pathology Dossiers</span>
                </h3>
                <p className="text-[11px] text-zinc-400 font-mono mt-0.5">Track progression of crop diseases, treatment cures and recovering cycles.</p>
              </div>

              {/* Filtering Controls */}
              <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                <div className="relative flex-1 sm:flex-initial">
                  <Search size={13} className="absolute left-2.5 top-2.5 text-zinc-500" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search pest / crops..."
                    className="pl-8 pr-3 py-1 bg-elegant-panel border border-emerald-900/20 rounded-md text-xs text-white placeholder-zinc-500 w-full focus:outline-hidden focus:ring-1 focus:ring-emerald-500 font-mono"
                  />
                </div>
                <select
                  value={cropFilter}
                  onChange={(e) => setCropFilter(e.target.value)}
                  className="bg-elegant-panel border border-emerald-900/20 text-xs text-zinc-300 rounded-md px-2 py-1 focus:outline-hidden font-mono"
                >
                  <option value="all">All Crops</option>
                  <option value="Sweet Potato (Kaukau)">Kaukau (Sweet Potato)</option>
                  <option value="Rice">Rice</option>
                  <option value="Cocoa">Cocoa (Traditional)</option>
                  <option value="Taro">Taro</option>
                  <option value="Garden Vegetables">Garden Greens</option>
                </select>
              </div>
            </div>

            {/* List and Selector */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
              
              {/* Report List Column */}
              <div className="md:col-span-5 space-y-2 h-[340px] overflow-y-auto pr-1">
                {filteredReports.length === 0 ? (
                  <div className="text-center py-16 text-xs text-zinc-500 font-mono border border-dashed border-emerald-900/10 rounded-lg">
                    No matching crop pathology cases.
                  </div>
                ) : (
                  filteredReports.map((report) => {
                    const lastCheck = report.history[report.history.length - 1];
                    const isSelected = report.id === selectedReportId;
                    return (
                      <div
                        key={report.id}
                        onClick={() => setSelectedReportId(report.id)}
                        className={`p-3 rounded-lg border transition-all cursor-pointer text-left relative ${
                          isSelected 
                            ? "bg-emerald-550/10 border-emerald-500/80 text-white" 
                            : "bg-elegant-panel hover:bg-white/5 border-emerald-900/10 text-slate-300"
                        }`}
                      >
                        <div className="flex justify-between items-start gap-1">
                          <span className="text-[10px] font-mono uppercase bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded-sm">
                            {report.cropName}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRemoveReport(report.id);
                            }}
                            className="text-zinc-500 hover:text-red-400 p-0.5"
                            title="Delete file log"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                        <h4 className="text-xs font-bold text-white mt-2 truncate">{report.pestName}</h4>
                        <p className="text-[11px] text-zinc-400 font-mono mt-0.5 flex items-center gap-1.5">
                          <span>📍 {report.blockName}</span>
                        </p>

                        <div className="flex items-center justify-between mt-3 pt-2 border-t border-emerald-900/10">
                          <span className="text-[10px] font-mono text-zinc-500">
                            Monthly data: {report.history.length} pts
                          </span>
                          
                          {/* Severity Indicator badge */}
                          <span className={`text-[10px] px-1.5 py-0.5 rounded-xs font-mono font-bold ${
                            lastCheck.severity > 45 
                              ? "bg-red-500/10 text-red-400 border border-red-500/20" 
                              : lastCheck.severity > 15 
                                ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                                : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                          }`}>
                            Severity: {lastCheck.severity}%
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Chart Visualizations & Selected Details Column */}
              <div className="md:col-span-7 bg-elegant-panel border border-emerald-900/10 p-4 rounded-xl flex flex-col justify-between">
                {selectedReport ? (
                  <div className="space-y-4">
                    <div className="flex justify-between items-start divide-y md:divide-y-0">
                      <div>
                        <span className="text-[10px] text-zinc-500 font-mono uppercase">Case ID: {selectedReport.id}</span>
                        <h3 className="text-sm font-bold text-white font-sans">{selectedReport.pestName}</h3>
                        <p className="text-[11px] text-zinc-400 font-mono mt-1">
                          Target crop: <strong className="text-emerald-400">{selectedReport.cropName}</strong> located on{" "}
                          <strong>{farms.find(f => f.id === selectedReport.farmId)?.name || "PNG Highlands"}</strong>
                        </p>
                      </div>
                    </div>

                    {/* Monthly progressing Recharts diagram */}
                    <div className="h-44 bg-elegant-card rounded-lg p-2 border border-emerald-990/10">
                      <p className="text-[9px] font-mono text-zinc-400 pb-2 flex items-center justify-between">
                        <span>MONTHLY PATHOGEN SEVERITY PROGRESSION</span>
                        <span className="text-emerald-400 flex items-center gap-1">
                          <TrendingUp size={10} /> Trend Curve
                        </span>
                      </p>
                      <ResponsiveContainer width="100%" height="85%">
                        <LineChart data={chartData} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#10b981" opacity={0.1} />
                          <XAxis dataKey="Month" fontSize={10} stroke="#cbd5e1" tickLine={false} />
                          <YAxis fontSize={10} stroke="#cbd5e1" domain={[0, 100]} tickLine={false} />
                          <Tooltip />
                          <Line 
                            type="monotone" 
                            dataKey="Severity %" 
                            stroke="#10b981" 
                            strokeWidth={3} 
                            activeDot={{ r: 5 }} 
                            dot={{ stroke: "#10b981", strokeWidth: 2, r: 2 }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>

                    {/* Progression Chronology detail notes */}
                    <div className="space-y-2">
                      <h4 className="text-[10px] font-mono text-zinc-400 tracking-wider font-bold">CHRONOLOGICAL FIELD CHECKS:</h4>
                      <div className="max-h-32 overflow-y-auto space-y-1.5 pr-1 divide-y divide-emerald-900/10">
                        {selectedReport.history.map((record, index) => (
                          <div key={index} className="pt-1.5 flex justify-between gap-4 text-xs">
                            <div className="space-y-0.5">
                              <span className="font-semibold text-white">{record.month} Update</span>
                              <p className="text-[10px] text-zinc-400 leading-normal">{record.notes}</p>
                            </div>
                            <div className="text-right flex-shrink-0">
                              <span className="text-[10px] font-mono font-bold block text-emerald-400">
                                {record.severity}% Severity
                              </span>
                              <span className="text-[9px] text-zinc-500 font-mono block">
                                {record.status}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Progress Addition Quick-Form */}
                    <form onSubmit={handleAddMonthlyStagePoint} className="pt-2 border-t border-emerald-900/10">
                      <p className="text-[10px] font-mono text-zinc-400 font-bold mb-1.5 uppercase tracking-wider">Log Monthly Progress Point:</p>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                        <input
                          type="text"
                          required
                          value={addMonth}
                          onChange={(e) => setAddMonth(e.target.value)}
                          placeholder="e.g. June"
                          className="bg-elegant-card border border-emerald-900/20 rounded-xs text-[10px] px-2 py-1 text-white focus:outline-hidden font-mono"
                        />
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            required
                            min={0}
                            max={100}
                            value={addSeverity}
                            onChange={(e) => setAddSeverity(Number(e.target.value))}
                            className="bg-elegant-card border border-emerald-900/20 rounded-xs text-[10px] px-2 py-1 text-white focus:outline-hidden font-mono w-full"
                            placeholder="Severity %"
                          />
                        </div>
                        <select
                          value={addStatus}
                          onChange={(e) => setAddStatus(e.target.value as any)}
                          className="bg-elegant-card border border-emerald-900/20 rounded-xs text-[10px] px-1 py-1 text-zinc-300 focus:outline-hidden font-mono"
                        >
                          <option value="Expanding">Expanding</option>
                          <option value="Contained">Contained</option>
                          <option value="Recovered">Recovered</option>
                          <option value="Slight Spraying">Slight Spraying</option>
                        </select>
                        <button
                          type="submit"
                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold px-2 py-1 rounded-xs transition-colors cursor-pointer"
                        >
                          Add Record
                        </button>
                      </div>
                      <input
                        type="text"
                        value={addNotes}
                        onChange={(e) => setAddNotes(e.target.value)}
                        placeholder="Pathology mitigation details and observations..."
                        className="w-full bg-elegant-card border border-emerald-900/20 rounded-xs text-[10px] px-2 py-1 mt-2 text-white focus:outline-hidden"
                      />
                    </form>
                  </div>
                ) : (
                  <div className="h-64 flex flex-col justify-center items-center text-center">
                    <Bug size={32} className="text-zinc-500 mb-2" />
                    <p className="text-xs text-zinc-500 font-mono">Select a pathology report on the left or click Report Plant Disease.</p>
                  </div>
                )}
              </div>

            </div>

          </div>

          {/* Plant Growth Stages Metrics Analysis Bar */}
          <div className="bg-elegant-card border border-emerald-950/30 rounded-xl p-5 shadow-xs transition-colors">
            <h3 className="text-xs font-mono font-bold tracking-widest text-zinc-500 uppercase mb-4">PNG Agro Cycles Distribution</h3>
            <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
              {["Land Preparation", "Sowing / Planting", "Vegetative", "Flowering", "Maturity", "Harvesting"].map((stg) => {
                const count = cropCycles.filter(c => c.stage === stg).length;
                return (
                  <div key={stg} className="bg-elegant-panel p-3 rounded-lg border border-emerald-900/10 text-center relative overflow-hidden">
                    <span className="text-zinc-500 text-[9px] font-mono uppercase block">{stg}</span>
                    <span className="text-xl font-extrabold text-white block mt-1">{count}</span>
                    <div className="absolute bottom-0 inset-x-0 h-0.5 bg-emerald-500/10" />
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: Plant Growing Cycles & Asset Linking */}
        <div className="space-y-6">
          
          <div className="bg-elegant-card border border-emerald-950/30 rounded-xl p-4 sm:p-5 shadow-xs">
            <div className="flex justify-between items-center pb-4 border-b border-emerald-900/15 mb-4">
              <div>
                <h3 className="text-sm font-bold text-white font-sans flex items-center gap-1.5">
                  <Sprout size={16} className="text-amber-500" />
                  <span>Crop Assets & Growth Stages</span>
                </h3>
                <p className="text-[11px] text-zinc-400 font-mono mt-0.5">Asset-paired plant cycle workflows.</p>
              </div>
            </div>

            {cropCycles.length === 0 ? (
              <div className="text-center py-20 text-xs text-zinc-500 font-mono border border-dashed border-emerald-900/10 rounded-lg">
                No active crop growing cycle assets registered yet.
              </div>
            ) : (
              <div className="space-y-4">
                {cropCycles.map((cycle) => {
                  const assignedFarm = farms.find(f => f.id === cycle.farmId)?.name || "PNG Area Site";
                  const assignedAsset = assets.find(a => a.id === cycle.pairedAssetId);
                  const progressPct = getStageColorPercentage(cycle.stage);

                  return (
                    <div key={cycle.id} className="bg-elegant-panel border border-emerald-900/10 rounded-xl p-4 space-y-3">
                      
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <span className="text-[9px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded-sm uppercase">
                            {cycle.cropType} Asset
                          </span>
                          <h4 className="text-xs font-bold text-white mt-1.5">{cycle.name}</h4>
                          <span className="text-[10px] text-zinc-400 font-mono block">📍 Farm: {assignedFarm}</span>
                        </div>
                        <button
                          onClick={() => handleDeleteCycle(cycle.id)}
                          className="text-zinc-500 hover:text-red-400 p-1"
                          title="Terminate cycle"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>

                      {/* Paired Assets details */}
                      <div className="bg-elegant-card p-2 rounded-lg border border-emerald-950/30 text-xs text-zinc-300">
                        <div className="flex items-center gap-1.5 text-[9px] font-mono text-zinc-500 uppercase tracking-widest font-bold">
                          <Cpu size={11} className="text-emerald-400" />
                          <span>Paired Technical Hardware:</span>
                        </div>
                        {assignedAsset ? (
                          <div className="flex justify-between items-center mt-1 text-[11px]">
                            <span className="text-white font-medium">{assignedAsset.name}</span>
                            <span className="text-[10px] font-mono bg-emerald-500/10 text-emerald-400 px-1 py-0.2 rounded-xs">
                              {assignedAsset.category}
                            </span>
                          </div>
                        ) : (
                          <div className="text-[11px] text-zinc-500 italic mt-1 font-mono">
                            No smart sensor/pump assigned. Click edit.
                          </div>
                        )}
                      </div>

                      {/* Progression bar visualizer */}
                      <div className="space-y-1 pt-1.5">
                        <div className="flex justify-between text-[10px] font-mono text-zinc-400">
                          <span>STAGE: <strong className="text-white">{cycle.stage}</strong></span>
                          <span>{progressPct}% Completion</span>
                        </div>
                        <div className="h-2 bg-elegant-card rounded-full overflow-hidden border border-emerald-950/30">
                          <div 
                            className="bg-amber-500 h-full rounded-full transition-all duration-300"
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                      </div>

                      {/* Stage increment steppers */}
                      <div className="flex justify-between items-center pt-2 gap-2 border-t border-emerald-900/10">
                        <div className="text-[10px] font-mono text-zinc-500">
                          <span>Est. Yield: </span>
                          <strong className="text-zinc-300">{cycle.targetYieldKg} KG</strong>
                        </div>
                        <div className="flex gap-1.5">
                          <button
                            onClick={() => handleMoveCropStage(cycle.id, "prev")}
                            disabled={cycle.stage === "Land Preparation"}
                            className="px-2 py-0.5 bg-elegant-card hover:bg-white/5 border border-emerald-900/20 rounded-xs text-[10px] text-zinc-400 hover:text-white cursor-pointer disabled:opacity-30 font-mono disabled:cursor-not-allowed"
                          >
                            Prev
                          </button>
                          <button
                            onClick={() => handleMoveCropStage(cycle.id, "next")}
                            disabled={cycle.stage === "Harvesting"}
                            className="px-2 py-0.5 bg-emerald-600 hover:bg-emerald-700 rounded-xs text-[10px] text-white cursor-pointer disabled:opacity-30 font-mono font-bold"
                          >
                            Advance
                          </button>
                        </div>
                      </div>

                    </div>
                  );
                })}
              </div>
            )}

          </div>

        </div>

      </div>

      {/* MODAL 1: REPORT NEW CROP PATHOLOGY CASES */}
      {showAddReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 animate-in fade-in transition-all">
          <div className="bg-elegant-card border border-emerald-900/30 p-6 rounded-xl w-full max-w-md shadow-xl max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-emerald-900/20">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Bug size={18} className="text-emerald-400" />
                <span>Report Crop Disease / Pest Attack</span>
              </h3>
              <button 
                onClick={() => setShowAddReportModal(false)}
                className="text-zinc-500 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddReport} className="space-y-4">
              <div>
                <label className="block text-xs font-mono font-semibold text-zinc-400 uppercase tracking-wider mb-1">Select Crop PlantType</label>
                <select
                  value={newCropName}
                  onChange={(e) => setNewCropName(e.target.value)}
                  className="w-full bg-elegant-panel border border-emerald-900/25 rounded-lg p-2.5 text-xs text-white uppercase tracking-wider"
                >
                  <option value="Sweet Potato (Kaukau)">Sweet Potato (Kaukau)</option>
                  <option value="Rice">Rice (Morobe Grains)</option>
                  <option value="Cocoa">Traditional Cocoa</option>
                  <option value="Taro">Taro Root Crop</option>
                  <option value="Garden Vegetables">Sogeri Greens & Vegetables</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono font-semibold text-zinc-400 uppercase tracking-wider mb-1">Pest Name or Disease Scientific Term</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Taro Beetle (Papuana uninodis) or Blight"
                  value={newPestName}
                  onChange={(e) => setNewPestName(e.target.value)}
                  className="w-full bg-elegant-panel border border-emerald-900/25 rounded-lg p-2.5 text-xs text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono font-semibold text-zinc-400 uppercase tracking-wider mb-1">Select Active Farm</label>
                  <select
                    required
                    value={newFarmId}
                    onChange={(e) => setNewFarmId(e.target.value)}
                    className="w-full bg-elegant-panel border border-emerald-900/25 rounded-lg p-2.5 text-xs text-zinc-300"
                  >
                    <option value="">-- Choose Farm --</option>
                    {farms.map(f => (
                      <option key={f.id} value={f.id}>{f.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-mono font-semibold text-zinc-400 uppercase tracking-wider mb-1">Block / Section Plot</label>
                  <input
                    type="text"
                    placeholder="e.g. Paddock 3C"
                    value={newBlockName}
                    onChange={(e) => setNewBlockName(e.target.value)}
                    className="w-full bg-elegant-panel border border-emerald-900/25 rounded-lg p-2.5 text-xs text-white"
                  />
                </div>
              </div>

              <div className="bg-elegant-panel/50 p-3 rounded-lg border border-emerald-900/10 space-y-3">
                <p className="text-[10px] font-mono text-emerald-400 font-bold uppercase tracking-widest flex items-center gap-1">
                  <TrendingUp size={11} />
                  <span>Initial Diagnosis Diagnostics</span>
                </p>
                
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400">Diagnosis Month</label>
                    <input
                      type="text"
                      required
                      value={initialMonth}
                      onChange={(e) => setInitialMonth(e.target.value)}
                      className="w-full bg-elegant-card border border-emerald-900/20 rounded-xs text-[10px] p-2 text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400">Severity (1-100%)</label>
                    <input
                      type="number"
                      required
                      min={0}
                      max={100}
                      value={initialSeverity}
                      onChange={(e) => setInitialSeverity(Number(e.target.value))}
                      className="w-full bg-elegant-card border border-emerald-900/20 rounded-xs text-[10px] p-2 text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-zinc-400">Severity Status</label>
                    <select
                      value={initialStatus}
                      onChange={(e) => setInitialStatus(e.target.value as any)}
                      className="w-full bg-elegant-card border border-emerald-900/20 rounded-xs text-[10px] p-2 text-zinc-300 font-mono"
                    >
                      <option value="Expanding">Expanding</option>
                      <option value="Contained">Contained</option>
                      <option value="Recovered">Recovered</option>
                      <option value="Slight Spraying">Slight Spraying</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-zinc-400">Observation Notes</label>
                  <textarea
                    rows={2}
                    placeholder="Add pesticide spray notes, leaf discoloration, physical coordinates..."
                    value={initialNotes}
                    onChange={(e) => setInitialNotes(e.target.value)}
                    className="w-full bg-elegant-card border border-emerald-900/20 rounded-xs text-[10px] p-2 text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddReportModal(false)}
                  className="bg-elegant-panel hover:bg-white/5 border border-emerald-900/20 text-xs px-4 py-2 rounded-lg font-mono text-zinc-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs px-4 py-2 rounded-lg font-bold"
                >
                  Save Disease dossier
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: ADD NEW CROP CYCLE GROWING TRACKER */}
      {showAddCycleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 animate-in fade-in transition-all">
          <div className="bg-elegant-card border border-emerald-900/30 p-6 rounded-xl w-full max-w-sm shadow-xl space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-emerald-900/20">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Sprout size={18} className="text-amber-500" />
                <span>Track Crop Growing Asset</span>
              </h3>
              <button 
                onClick={() => setShowAddCycleModal(false)}
                className="text-zinc-500 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddCycle} className="space-y-4">
              <div>
                <label className="block text-xs font-mono font-semibold text-zinc-400 uppercase tracking-wider mb-1">Crop Type & Variant</label>
                <select
                  value={cycleCropType}
                  onChange={(e) => setCycleCropType(e.target.value)}
                  className="w-full bg-elegant-panel border border-emerald-900/25 rounded-lg p-2.5 text-xs text-white"
                >
                  <option value="Sweet Potato">Sweet Potato (Kaukau)</option>
                  <option value="Rice">Rice Grains</option>
                  <option value="Cocoa">Traditional Cocoa Pods</option>
                  <option value="Taro">Highlands Taro</option>
                  <option value="Garden Greens">Sogeri Greens</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono font-semibold text-zinc-400 uppercase tracking-wider mb-1">Crop Block Label Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Markham East Sweet Potato Block B"
                  value={cycleName}
                  onChange={(e) => setCycleName(e.target.value)}
                  className="w-full bg-elegant-panel border border-emerald-900/25 rounded-lg p-2.5 text-xs text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-semibold text-zinc-400 uppercase tracking-wider mb-1">Assign to Site Farm</label>
                <select
                  required
                  value={cycleFarmId}
                  onChange={(e) => setCycleFarmId(e.target.value)}
                  className="w-full bg-elegant-panel border border-emerald-900/25 rounded-lg p-2.5 text-xs text-zinc-300"
                >
                  <option value="">-- Choose Farm Site --</option>
                  {farms.map(f => (
                    <option key={f.id} value={f.id}>{f.name}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono font-semibold text-zinc-400 uppercase tracking-wider mb-1">Pair Equipment/Asset</label>
                  <select
                    value={cyclePairedAssetId}
                    onChange={(e) => setCyclePairedAssetId(e.target.value)}
                    className="w-full bg-elegant-panel border border-emerald-900/25 rounded-lg p-2.5 text-xs text-zinc-300"
                  >
                    <option value="">-- None --</option>
                    {assets.map(a => (
                      <option key={a.id} value={a.id}>{a.name} ({a.category})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-mono font-semibold text-zinc-400 uppercase tracking-wider mb-1">Target Yield (KG)</label>
                  <input
                    type="number"
                    required
                    value={cycleYield}
                    onChange={(e) => setCycleYield(Number(e.target.value))}
                    className="w-full bg-elegant-panel border border-emerald-900/25 rounded-lg p-2.5 text-xs text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono font-semibold text-zinc-400 uppercase tracking-wider mb-1">Starting Life-stage</label>
                <select
                  value={cycleStage}
                  onChange={(e) => setCycleStage(e.target.value as any)}
                  className="w-full bg-elegant-panel border border-emerald-900/25 rounded-lg p-2.5 text-xs text-white"
                >
                  <option value="Land Preparation">Land Preparation</option>
                  <option value="Sowing / Planting">Sowing / Planting</option>
                  <option value="Vegetative">Vegetative</option>
                  <option value="Flowering">Flowering</option>
                  <option value="Maturity">Maturity</option>
                  <option value="Harvesting">Harvesting</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2 animate-out">
                <button
                  type="button"
                  onClick={() => setShowAddCycleModal(false)}
                  className="bg-elegant-panel hover:bg-white/5 border border-emerald-900/20 text-xs px-4 py-2 rounded-lg font-mono text-zinc-400"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-amber-500 hover:bg-amber-600 text-white text-xs px-4 py-2 rounded-lg font-bold"
                >
                  Start Tracking Cycle
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
