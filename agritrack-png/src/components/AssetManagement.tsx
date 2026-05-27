import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { Asset, AssetCategory, AssetStatus, AssetCondition, MaintenanceTask } from "../types";
import prLogo from "@/images/pr.png";
import { 
  Search, 
  Plus, 
  Wrench, 
  Trash, 
  QrCode, 
  Camera, 
  BadgePercent, 
  TrendingDown, 
  Coins, 
  AlertTriangle, 
  Cpu, 
  Activity, 
  History, 
  CheckCircle2, 
  Hammer, 
  Calendar, 
  User, 
  MapPin, 
  Sparkles,
  ChevronRight,
  Info
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import QRCode from "qrcode";
import { QRScannerModal } from "./QRScannerModal";

export const AssetManagement: React.FC = () => {
  const { assets, farms, orgUsers, addAsset, updateAsset, profile, maintenance, addMaintenance, logActivity } = useApp();
  const [showAddForm, setShowAddForm] = useState(false);
  const [showQRModal, setShowQRModal] = useState<Asset | null>(null);
  const [qrBase64, setQrBase64] = useState("");
  const [showScanner, setShowScanner] = useState(false);

  // Inspector States
  const [selectedAssetId, setSelectedAssetId] = useState<string>("");
  const [cropCycles, setCropCycles] = useState<any[]>([]);

  // Search & Filters
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  // Add Asset Form states
  const [name, setName] = useState("");
  const [category, setCategory] = useState<AssetCategory>("Machinery");
  const [serialNumber, setSerialNumber] = useState("");
  const [purchaseDate, setPurchaseDate] = useState("");
  const [purchaseCost, setPurchaseCost] = useState("");
  const [currentValue, setCurrentValue] = useState("");
  const [assignedFarmId, setAssignedFarmId] = useState("");
  const [assignedStaffId, setAssignedStaffId] = useState("");
  const [status, setStatus] = useState<AssetStatus>("Active");
  const [condition, setCondition] = useState<AssetCondition>("Good");
  const [lastServiceDate, setLastServiceDate] = useState("");
  const [nextServiceDate, setNextServiceDate] = useState("");
  const [notes, setNotes] = useState("");

  // Quick Work Order states
  const [techName, setTechName] = useState("");
  const [workCost, setWorkCost] = useState("");
  const [workDesc, setWorkDesc] = useState("");
  const [toggleToMaint, setToggleToMaint] = useState(false);

  // Toggle visual graphics
  const [showDepreciationChart, setShowDepreciationChart] = useState(true);

  const canEdit = profile?.role === "Admin" || profile?.role === "Manager";

  // Load Crop Cycles matching assets
  useEffect(() => {
    const stored = localStorage.getItem("agritrack_guest_crop_cycles2");
    if (stored) {
      setCropCycles(JSON.parse(stored));
    }
    // Set default selected asset if exists and none selected yet
    if (assets.length > 0 && !selectedAssetId) {
      setSelectedAssetId(assets[0].id);
    }
  }, [assets, selectedAssetId]);

  useEffect(() => {
    if (showQRModal) {
      QRCode.toDataURL(`agritrack://asset/${showQRModal.id}`)
        .then(url => setQrBase64(url))
        .catch(err => console.error("Error generating QR code", err));
    } else {
      setQrBase64("");
    }
  }, [showQRModal]);

  // Submit new Asset
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !serialNumber || !assignedFarmId) return;

    const finalPurchaseCost = parseFloat(purchaseCost) || 0;
    const finalCurrentValue = parseFloat(currentValue) || 0;

    await addAsset({
      name,
      category,
      serialNumber,
      purchaseDate,
      purchaseCost: finalPurchaseCost,
      currentValue: finalCurrentValue,
      assignedFarmId,
      assignedStaffId,
      status,
      condition,
      lastServiceDate,
      nextServiceDate,
      notes,
    });

    // Reset
    setName("");
    setSerialNumber("");
    setPurchaseCost("");
    setCurrentValue("");
    setNotes("");
    setShowAddForm(false);
  };

  const handleUpdateStatus = async (assetId: string, currentStatus: AssetStatus) => {
    const nextStates: Record<AssetStatus, AssetStatus> = {
      "Active": "Maintenance",
      "Maintenance": "Active",
      "Lost": "Active",
      "Retired": "Active"
    };
    await updateAsset(assetId, { status: nextStates[currentStatus] });
  };

  // Submit quick mechanical work order inside inspection sidebar
  const handleAddWorkOrder = async (e: React.FormEvent, asset: Asset) => {
    e.preventDefault();
    if (!techName || !workDesc) return;

    const maintenanceFee = parseFloat(workCost) || 0;

    // Call Context action to append repair task
    await addMaintenance({
      assetId: asset.id,
      date: new Date().toISOString().split("T")[0],
      technician: techName,
      description: workDesc,
      cost: maintenanceFee,
      status: toggleToMaint ? "In Progress" : "Completed"
    });

    // Auto update asset condition and status if toggled
    const updatedStatus = toggleToMaint ? "Maintenance" : asset.status;
    const updatedValue = Math.max(asset.currentValue, asset.currentValue + (maintenanceFee * 0.25)); // Repair adds minor valuation restoration
    
    await updateAsset(asset.id, {
      status: updatedStatus,
      condition: toggleToMaint ? "Fair" : "Excellent",
      currentValue: Number(updatedValue.toFixed(0)),
      lastServiceDate: new Date().toISOString().split("T")[0]
    });

    // Reset fields
    setTechName("");
    setWorkCost("");
    setWorkDesc("");
    setToggleToMaint(false);
  };

  // Filter computations
  const filteredAssets = assets.filter(a => {
    const matchesSearch = a.name.toLowerCase().includes(search.toLowerCase()) || a.serialNumber.toLowerCase().includes(search.toLowerCase());
    const matchesCat = catFilter === "All" || a.category === catFilter;
    const matchesStatus = statusFilter === "All" || a.status === statusFilter;
    return matchesSearch && matchesCat && matchesStatus;
  });

  const selectedAsset = assets.find(a => a.id === selectedAssetId) || assets[0];

  // 1. COMPUTE PROFESSIONAL METRICS
  const totalPurchaseValue = assets.reduce((sum, a) => sum + (a.purchaseCost || 0), 0);
  const totalCurrentValue = assets.reduce((sum, a) => sum + (a.currentValue || 0), 0);
  const totalDepreciation = totalPurchaseValue > 0 
    ? ((totalPurchaseValue - totalCurrentValue) / totalPurchaseValue) * 100 
    : 0;

  const activeCount = assets.filter(a => a.status === "Active").length;
  const operationalRate = assets.length > 0 ? (activeCount / assets.length) * 100 : 0;

  // Assets needing immediate service: poor condition OR maintenance status OR nextServiceDate today/overdue
  const todayStr = new Date().toISOString().split("T")[0];
  const pendingMaintCount = assets.filter(a => 
    a.status === "Maintenance" || 
    a.condition === "Poor" || 
    (a.nextServiceDate && a.nextServiceDate <= todayStr)
  ).length;

  // 2. BUILD CHART DATA GROUPED BY CATEGORY
  const categoriesList: AssetCategory[] = [
    "Machinery", 
    "Vehicles", 
    "Equipment", 
    "Solar Systems", 
    "Water Tanks", 
    "Irrigation Systems", 
    "Feed Mixers"
  ];

  const categoryChartData = categoriesList.map(cat => {
    const catAssets = assets.filter(a => a.category === cat);
    const cost = catAssets.reduce((sum, a) => sum + (a.purchaseCost || 0), 0);
    const worth = catAssets.reduce((sum, a) => sum + (a.currentValue || 0), 0);
    return {
      name: cat,
      "Purchase Cost": cost,
      "Current Worth": worth
    };
  }).filter(item => item["Purchase Cost"] > 0 || item["Current Worth"] > 0);

  // Asset's relative depreciation
  const assetDepreciationPct = selectedAsset 
    ? selectedAsset.purchaseCost > 0 
      ? ((selectedAsset.purchaseCost - selectedAsset.currentValue) / selectedAsset.purchaseCost) * 100 
      : 0
    : 0;

  // Get paired crop cycles
  const pairedCrops = selectedAsset 
    ? cropCycles.filter(c => c.pairedAssetId === selectedAsset.id) 
    : [];

  const historicalTasks = selectedAsset 
    ? maintenance.filter(m => m.assetId === selectedAsset.id) 
    : [];

  return (
    <div className="space-y-6">
      
      {/* 1. HEADER PANEL WITH ACTION TRIGGERS */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white dark:bg-zinc-900 px-5 py-4 border border-gray-105 dark:border-zinc-800 rounded-xl shadow-xs gap-4 transition-colors">
        <div>
          <div className="flex items-center gap-2.5">
            <img 
              src={prLogo} 
              alt="AgriTrack Logo" 
              className="w-10 h-10 object-contain rounded-lg border border-emerald-900/10 dark:border-zinc-800 bg-emerald-50/20 dark:bg-zinc-950 p-1 shrink-0"
              referrerPolicy="no-referrer"
            />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <h3 className="text-base font-bold text-gray-800 dark:text-gray-100 font-sans">Agricultural Asset Registry</h3>
              </div>
              <p className="text-xs text-gray-500 dark:text-zinc-400 font-mono mt-0.5">Dual-audit machinery diagnostics, GPS hardware tags, and growing fields alignment.</p>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          <button
            onClick={() => setShowScanner(true)}
            className="flex-1 sm:flex-none justify-center bg-gray-50 hover:bg-gray-100 text-gray-750 border border-gray-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 dark:text-zinc-350 dark:border-zinc-700 font-medium text-xs px-3 py-2 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Camera size={14} />
            <span>Scan QR Placard</span>
          </button>
          
          <button
            onClick={() => setShowDepreciationChart(!showDepreciationChart)}
            className="flex-1 sm:flex-none justify-center bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-100 dark:bg-emerald-950/30 dark:hover:bg-emerald-950/50 dark:text-emerald-400 dark:border-emerald-900/30 font-medium text-xs px-3 py-2 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Activity size={14} />
            <span>{showDepreciationChart ? "Hide Chart" : "Audit Chart"}</span>
          </button>

          {canEdit && (
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              id="add-asset-btn"
              className="flex-1 sm:flex-none justify-center bg-emerald-850 hover:bg-emerald-900 text-white font-medium text-xs px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
            >
              <Plus size={14} />
              <span>Register System Asset</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. ENTERPRISE KPI DASHBOARD METRICS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        
        {/* Total Capital */}
        <div className="bg-white dark:bg-zinc-900 p-4 border border-gray-100 dark:border-zinc-800 rounded-xl transition-all shadow-xs flex items-center gap-3">
          <div className="p-3 bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400 rounded-lg shrink-0">
            <Coins size={20} />
          </div>
          <div className="min-w-0">
            <span className="text-[10px] text-gray-400 dark:text-zinc-500 font-mono uppercase tracking-wider block">Capital Investment</span>
            <span className="text-sm font-bold text-gray-800 dark:text-white font-mono block">K {totalPurchaseValue.toLocaleString()}</span>
            <span className="text-[9px] text-zinc-400 font-mono">Original co-op procurement</span>
          </div>
        </div>

        {/* Present Value & Depreciation */}
        <div className="bg-white dark:bg-zinc-900 p-4 border border-gray-100 dark:border-zinc-800 rounded-xl transition-all shadow-xs flex items-center gap-3">
          <div className="p-3 bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400 rounded-lg shrink-0">
            <BadgePercent size={20} />
          </div>
          <div className="min-w-0">
            <span className="text-[10px] text-gray-400 dark:text-zinc-500 font-mono uppercase tracking-wider block">Residual Value</span>
            <span className="text-sm font-bold text-gray-800 dark:text-white font-mono block">K {totalCurrentValue.toLocaleString()}</span>
            <span className="text-[9px] text-red-500 dark:text-red-400 font-mono flex items-center gap-0.5">
              <TrendingDown size={10} /> -{totalDepreciation.toFixed(1)}% Depreciation
            </span>
          </div>
        </div>

        {/* Operational Rate */}
        <div className="bg-white dark:bg-zinc-900 p-4 border border-gray-100 dark:border-zinc-800 rounded-xl transition-all shadow-xs flex items-center gap-3">
          <div className="p-3 bg-blue-500/10 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400 rounded-lg shrink-0">
            <Activity size={20} />
          </div>
          <div className="min-w-0">
            <span className="text-[10px] text-gray-400 dark:text-zinc-500 font-mono uppercase tracking-wider block">Active Fleet Rate</span>
            <span className="text-sm font-bold text-gray-800 dark:text-white font-mono block">{operationalRate.toFixed(1)}%</span>
            <span className="text-[9px] text-zinc-400 font-mono">{activeCount} of {assets.length} operational</span>
          </div>
        </div>

        {/* Action Flag alerts */}
        <div className={`p-4 border rounded-xl transition-all shadow-xs flex items-center gap-3 ${
          pendingMaintCount > 0 
            ? "bg-red-500/5 border-red-200/50 dark:border-red-900/40" 
            : "bg-white dark:bg-zinc-900 border-gray-100 dark:border-zinc-800"
        }`}>
          <div className={`p-3 rounded-lg shrink-0 ${
            pendingMaintCount > 0 
              ? "bg-red-500/10 text-red-650 dark:bg-red-500/20 dark:text-red-400" 
              : "bg-gray-100 text-gray-600 dark:bg-zinc-800 dark:text-zinc-400"
          }`}>
            <AlertTriangle size={20} />
          </div>
          <div className="min-w-0">
            <span className="text-[10px] text-gray-400 dark:text-zinc-500 font-mono uppercase tracking-wider block">Alert Warning Flag</span>
            <span className={`text-sm font-bold font-mono block ${pendingMaintCount > 0 ? "text-red-605 dark:text-red-400" : "text-gray-800 dark:text-white"}`}>
              {pendingMaintCount} Systems
            </span>
            <span className="text-[9px] text-zinc-400 font-mono">Overdue or poor health</span>
          </div>
        </div>

      </div>

      {/* 3. CHART COMPONENT: COST AUDITING PROGRESS */}
      {showDepreciationChart && categoryChartData.length > 0 && (
        <div className="bg-white dark:bg-zinc-900 p-5 border border-gray-100 dark:border-zinc-800 rounded-xl transition-colors shadow-xs">
          <div className="flex justify-between items-center mb-4 border-b border-gray-50 dark:border-zinc-850 pb-2">
            <div>
              <h4 className="text-xs font-mono font-bold tracking-widest text-emerald-800 dark:text-emerald-400 uppercase">Valuation Ledger Comparison Profile</h4>
              <p className="text-[10px] text-gray-500 dark:text-zinc-400 mt-0.5">Category-level aggregate capital cost vs. current depreciated valuation in PNG Kina (K)</p>
            </div>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryChartData} margin={{ top: 10, right: 10, left: -10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" className="dark:stroke-zinc-800" opacity={0.6} />
                <XAxis dataKey="name" fontSize={10} tickLine={false} stroke="#6B7280" />
                <YAxis fontSize={10} tickLine={false} stroke="#6B7280" />
                <Tooltip formatter={(val: number) => [`K ${val.toLocaleString()}`, ""]} contentStyle={{ fontSize: 11 }} />
                <Legend wrapperStyle={{ fontSize: 10 }} />
                <Bar dataKey="Purchase Cost" fill="#34d399" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Current Worth" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* 4. ASSET ADDING FORM */}
      {showAddForm && (
        <div className="bg-white dark:bg-zinc-900 border border-emerald-100 dark:border-zinc-800 rounded-xl p-5 shadow-sm transition-all animate-in slide-in-from-top-4">
          <div className="flex justify-between items-center border-b border-gray-100 dark:border-zinc-800 pb-3 mb-4">
            <span className="text-xs font-mono font-bold text-emerald-800 dark:text-emerald-400 uppercase tracking-widest">Register New Co-Op Asset</span>
            <button onClick={() => setShowAddForm(false)} className="text-gray-400 text-xs hover:underline cursor-pointer">Close</button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-gray-600 dark:text-zinc-400 font-mono font-medium">Asset Name / Model Description</label>
                <input 
                  type="text" 
                  placeholder="e.g. Massey Ferguson Tractor or Solar Inverter"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-800 rounded-lg bg-gray-50/50 dark:bg-zinc-950 text-gray-800 dark:text-gray-200 outline-none focus:border-emerald-500" 
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-gray-600 dark:text-zinc-400 font-mono font-medium">Category</label>
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value as AssetCategory)}
                  className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-800 rounded-lg bg-gray-50/50 dark:bg-zinc-950 text-gray-800 dark:text-gray-200 outline-none"
                >
                  <option value="Machinery">Machinery (Tractor, Generator)</option>
                  <option value="Vehicles">Vehicles (Ute, motorbike, Forklift)</option>
                  <option value="Equipment">Farm Equipment (Solar wells, mixers)</option>
                  <option value="Solar Systems">Solar Arrays / Battery banks</option>
                  <option value="Water Tanks">Storage Water Tanks</option>
                  <option value="Irrigation Systems">Irrigation Systems</option>
                  <option value="Feed Mixers">Animal Feed Processors</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-gray-600 dark:text-zinc-400 font-mono font-medium">Serial / Barcode Tag Number</label>
                <input 
                  type="text" 
                  placeholder="e.g. SN-84902-X"
                  required
                  value={serialNumber}
                  onChange={e => setSerialNumber(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-800 rounded-lg bg-gray-50/50 dark:bg-zinc-950 text-gray-800 dark:text-gray-200 outline-none" 
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-gray-600 dark:text-zinc-400 font-mono font-medium">Assigned Farm Site</label>
                <select
                  required
                  value={assignedFarmId}
                  onChange={e => setAssignedFarmId(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-800 rounded-lg bg-gray-50/50 dark:bg-zinc-950 text-gray-800 dark:text-gray-200 outline-none"
                >
                  <option value="">-- Choose Farm Site --</option>
                  {farms.map(f => (
                    <option key={f.id} value={f.id}>{f.name} ({f.province})</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-gray-600 dark:text-zinc-400 font-mono font-medium">Responsible Staff Manager</label>
                <select
                  value={assignedStaffId}
                  onChange={e => setAssignedStaffId(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-800 rounded-lg bg-gray-50/50 dark:bg-zinc-950 text-gray-800 dark:text-gray-200 outline-none"
                >
                  <option value="">-- Choose Staff Officer --</option>
                  {orgUsers.map(user => (
                    <option key={user.id} value={user.id}>{user.name} ({user.role})</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-gray-600 dark:text-zinc-400 font-mono font-medium">Overall Condition</label>
                <select
                  value={condition}
                  onChange={e => setCondition(e.target.value as AssetCondition)}
                  className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-800 rounded-lg bg-gray-50/50 dark:bg-zinc-950 text-gray-800 dark:text-gray-200 outline-none"
                >
                  <option value="Excellent">Excellent condition</option>
                  <option value="Good">Good functional wear</option>
                  <option value="Fair">Fair (Needs monitor)</option>
                  <option value="Poor">Poor (Must service)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-gray-600 dark:text-zinc-400 font-mono font-medium">Purchase Date</label>
                <input 
                  type="date" 
                  value={purchaseDate}
                  onChange={e => setPurchaseDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-800 rounded-lg bg-gray-50/50 dark:bg-zinc-950 text-gray-800 dark:text-gray-200 outline-none" 
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-gray-600 dark:text-zinc-400 font-mono font-medium">Purchase Price Cost (PGK)</label>
                <input 
                  type="number" 
                  placeholder="e.g. 45000"
                  value={purchaseCost}
                  onChange={e => setPurchaseCost(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-800 rounded-lg bg-gray-50/50 dark:bg-zinc-950 text-gray-800 dark:text-gray-200 outline-none" 
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-gray-600 dark:text-zinc-400 font-mono font-medium">Current Inspected Value (PGK)</label>
                <input 
                  type="number" 
                  placeholder="e.g. 38000"
                  value={currentValue}
                  onChange={e => setCurrentValue(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-800 rounded-lg bg-gray-50/50 dark:bg-zinc-950 text-gray-800 dark:text-gray-200 outline-none" 
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-gray-600 dark:text-zinc-400 font-mono font-medium">Last Scheduled Maintain Date</label>
                <input 
                  type="date" 
                  value={lastServiceDate}
                  onChange={e => setLastServiceDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-800 rounded-lg bg-gray-50/50 dark:bg-zinc-950 text-gray-800 dark:text-gray-200 outline-none" 
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-gray-600 dark:text-zinc-400 font-mono font-medium">Next Service Advisory Date</label>
                <input 
                  type="date" 
                  value={nextServiceDate}
                  onChange={e => setNextServiceDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-800 rounded-lg bg-gray-50/50 dark:bg-zinc-950 text-gray-800 dark:text-gray-200 outline-none" 
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-gray-600 dark:text-zinc-400 font-mono font-medium">Operational Status</label>
                <select
                  value={status}
                  onChange={e => setStatus(e.target.value as AssetStatus)}
                  className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-800 rounded-lg bg-gray-50/50 dark:bg-zinc-950 text-gray-800 dark:text-gray-200 outline-none"
                >
                  <option value="Active">Active Operational</option>
                  <option value="Maintenance">Under Repair / Shop</option>
                  <option value="Lost">Lost / Missing</option>
                  <option value="Retired">Retired / Out of order</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-gray-600 dark:text-zinc-400 font-mono font-medium">Functional Description & Warranty Notes</label>
              <textarea
                placeholder="Include maintenance intervals, battery state, engine hours, spare parts needed..."
                value={notes}
                onChange={e => setNotes(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-800 rounded-lg bg-gray-50/50 dark:bg-zinc-950 text-gray-800 dark:text-gray-200 outline-none" 
              />
            </div>

            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="bg-gray-100 hover:bg-gray-200 dark:bg-zinc-800 dark:hover:bg-zinc-750 text-gray-700 dark:text-zinc-350 px-4 py-2 rounded-lg font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-emerald-800 hover:bg-emerald-950 text-white font-semibold px-5 py-2 rounded-lg shadow-xs"
              >
                Assemble &amp; Commit Asset Document
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 5. FILTER & SEARCH PARAMETERS */}
      <div className="flex flex-col sm:flex-row gap-3 bg-white dark:bg-zinc-900 p-3.5 rounded-xl border border-gray-100 dark:border-zinc-800 transition-colors shadow-2xs">
        <div className="relative flex-1 text-xs">
          <Search className="absolute left-3 top-2.5 text-gray-400" size={15} />
          <input 
            type="text" 
            placeholder="Search asset register by name, model or tag serial..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full h-9 pl-9 pr-4 bg-gray-50/70 dark:bg-zinc-950 border border-gray-100 dark:border-zinc-800 rounded-lg outline-none text-gray-750 dark:text-zinc-200 text-xs focus:ring-1 focus:ring-emerald-500"
          />
        </div>
        <div className="flex gap-2 text-xs">
          <select
            value={catFilter}
            onChange={e => setCatFilter(e.target.value)}
            className="px-3 h-9 bg-gray-50/70 dark:bg-zinc-950 border border-gray-100 dark:border-zinc-800 rounded-lg outline-none text-gray-750 dark:text-zinc-300 font-mono"
          >
            <option value="All">All Categories</option>
            {categoriesList.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="px-3 h-9 bg-gray-50/70 dark:bg-zinc-950 border border-gray-100 dark:border-zinc-800 rounded-lg outline-none text-gray-750 dark:text-zinc-300 font-mono"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Operational (Active)</option>
            <option value="Maintenance">In maintenance</option>
            <option value="Lost">Lost / Missing</option>
            <option value="Retired">Retired / Out of line</option>
          </select>
        </div>
      </div>

      {/* 6. GRID OF CARDS + SIDEBAR INTERACTIVE DETAILED INSPECTOR */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Assets List Column (takes 2 columns) */}
        <div className="lg:col-span-2 space-y-4">
          {filteredAssets.length === 0 ? (
            <div className="bg-white dark:bg-zinc-900 py-16 border border-gray-100 dark:border-zinc-800 rounded-xl text-center text-xs text-gray-400 font-mono transition-colors">
              No registered assets found matching these tracking filters.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredAssets.map((asset) => {
                const isSelected = asset.id === selectedAssetId;
                const farmName = farms.find(f => f.id === asset.assignedFarmId)?.name || "Unassigned Site";
                const staffName = orgUsers.find(u => u.id === asset.assignedStaffId)?.name || "No Manager";
                
                return (
                  <div 
                    key={asset.id}
                    onClick={() => setSelectedAssetId(asset.id)}
                    className={`bg-white dark:bg-zinc-900 rounded-xl overflow-hidden flex flex-col justify-between transition-all cursor-pointer relative ${
                      isSelected 
                        ? "border-2 border-emerald-555 ring-1 ring-emerald-500/20 shadow-md transform scale-[1.01]" 
                        : "border border-gray-101 dark:border-zinc-800 hover:border-emerald-900/20 hover:scale-[1.005] shadow-2xs"
                    }`}
                  >
                    {/* Visual indicators for categories */}
                    <div className="h-1 bg-emerald-600" />
                    
                    <div className="p-4 flex-1 space-y-3.5">
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <span className="text-[9px] font-mono bg-emerald-50 text-emerald-800 dark:bg-zinc-800 dark:text-zinc-300 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                            {asset.category}
                          </span>
                          <h4 className="text-sm font-bold text-gray-900 dark:text-zinc-200 mt-2 line-clamp-1">{asset.name}</h4>
                          <span className="text-[10px] text-zinc-400 font-mono">📍 Site: {farmName}</span>
                        </div>
                        
                        {/* Status Label badge */}
                        <span className={`px-2 py-0.5 rounded-sm text-[9px] uppercase font-mono font-bold border ${
                          asset.status === "Active" 
                            ? "bg-emerald-50/40 text-emerald-700 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-800/30" 
                            : asset.status === "Maintenance" 
                              ? "bg-amber-50/40 text-amber-700 border-amber-200 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-800/30 animate-pulse" 
                              : "bg-red-50/40 text-red-700 border-red-200 dark:bg-red-950/20 dark:text-red-400 dark:border-red-800/30"
                        }`}>
                          {asset.status === "Active" ? "Ready" : asset.status}
                        </span>
                      </div>

                      {/* Specs snippet */}
                      <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[11px] font-sans border-t border-gray-50 dark:border-zinc-850 pt-2 leading-relaxed text-gray-500 dark:text-zinc-400">
                        <div>
                          <span className="text-[9px] font-mono text-gray-400 uppercase tracking-wide">Brand Serial</span>
                          <p className="font-semibold text-gray-800 dark:text-zinc-300 truncate font-mono">{asset.serialNumber}</p>
                        </div>
                        <div>
                          <span className="text-[9px] font-mono text-gray-400 uppercase tracking-wide">Rep. Condition</span>
                          <p className={`font-semibold ${
                            asset.condition === "Excellent" || asset.condition === "Good" 
                              ? "text-emerald-600 dark:text-emerald-400" 
                              : asset.condition === "Fair" 
                                ? "text-amber-600 dark:text-amber-400" 
                                : "text-red-500"
                          }`}>{asset.condition}</p>
                        </div>
                      </div>
                      
                      {/* Short Advisory info */}
                      <p className="text-[11px] text-gray-500 dark:text-zinc-400 italic font-sans truncate">
                        "{asset.notes || "System fully diagnostic verified."}"
                      </p>
                    </div>

                    {/* Footer tags and scanner triggers */}
                    <div className="px-4 py-2 bg-gray-50/70 dark:bg-zinc-950 border-t border-gray-50 dark:border-zinc-850 flex justify-between items-center text-[10px] text-gray-400 font-mono">
                      <div className="flex gap-1.5" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => {
                            setShowQRModal(asset);
                          }}
                          className="p-1 text-gray-500 hover:text-emerald-700 dark:hover:text-emerald-400 rounded hover:bg-white dark:hover:bg-zinc-900 cursor-pointer"
                          title="Print Placard Barcode"
                        >
                          <QrCode size={13} />
                        </button>
                        {canEdit && (
                          <button
                            onClick={() => handleUpdateStatus(asset.id, asset.status)}
                            className="p-1 text-gray-500 hover:text-amber-600 dark:hover:text-amber-400 rounded hover:bg-white dark:hover:bg-zinc-900 cursor-pointer"
                            title="Toggle Maintenance Status"
                          >
                            <Wrench size={13} />
                          </button>
                        )}
                      </div>
                      <span>Officer: <strong className="text-zinc-500 dark:text-zinc-300">{staffName.split(" ")[0]}</strong></span>
                    </div>

                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Asset Live Detailed Inspector Panel (takes 1 column) */}
        <div className="lg:col-span-1 space-y-4">
          {selectedAsset ? (
            <div className="bg-white dark:bg-zinc-900 border border-emerald-500/10 dark:border-zinc-800 rounded-xl p-5 shadow-xs transition-all space-y-4 h-fit lg:sticky lg:top-20">
              
              {/* Target Banner */}
              <div className="pb-3 border-b border-gray-100 dark:border-zinc-800">
                <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest font-bold block">LIVE SYSTEM DIAGNOSIS</span>
                <h3 className="text-sm font-bold text-gray-900 dark:text-white mt-1 font-sans">{selectedAsset.name}</h3>
                <span className="text-[10px] font-mono text-emerald-550 dark:text-emerald-400 font-semibold uppercase">{selectedAsset.category} • Condition: {selectedAsset.condition}</span>
              </div>

              {/* Specification stats grid */}
              <div className="space-y-2 text-[11px] font-sans">
                
                {/* Financial Depreciation Meter */}
                <div className="bg-gray-50 dark:bg-zinc-950 p-2.5 rounded-lg border border-gray-100 dark:border-zinc-850 space-y-1.5">
                  <div className="flex justify-between text-[10px] font-mono">
                    <span className="text-gray-405 font-semibold">ASSET DEPRECIATION VALUE</span>
                    <span className="text-zinc-800 dark:text-zinc-200 font-bold">-{assetDepreciationPct.toFixed(1)}% Lost</span>
                  </div>
                  <div className="h-1.5 bg-gray-200 dark:bg-zinc-850 rounded-full overflow-hidden">
                    <div 
                      className="bg-amber-500 h-full rounded-full"
                      style={{ width: `${Math.min(100, assetDepreciationPct)}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-gray-400 font-mono">
                    <span>Value: K {selectedAsset.currentValue.toLocaleString()}</span>
                    <span>Cost: K {selectedAsset.purchaseCost.toLocaleString()}</span>
                  </div>
                </div>

                {/* Technical Coordinates pairing */}
                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <span className="text-gray-400 text-[10px] font-mono uppercase block">Serial Tags</span>
                    <span className="font-semibold text-gray-800 dark:text-zinc-300 font-mono break-all">{selectedAsset.serialNumber}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 text-[10px] font-mono uppercase block">Responsible Officer</span>
                    <span className="font-semibold text-gray-800 dark:text-zinc-300">
                      {orgUsers.find(u => u.id === selectedAsset.assignedStaffId)?.name || "Default Staff"}
                    </span>
                  </div>
                </div>

                {/* Smart Agricultural field alignment pairings */}
                <div className="bg-emerald-500/5 dark:bg-emerald-950/25 p-3 rounded-lg border border-emerald-900/15 space-y-1">
                  <span className="text-[9px] font-mono text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1">
                    <Cpu size={11} />
                    <span>Cross-referenced Smart Fields:</span>
                  </span>
                  {pairedCrops.length > 0 ? (
                    <div className="space-y-1.5 pt-1">
                      {pairedCrops.map(crop => (
                        <div key={crop.id} className="text-[11px] text-zinc-800 dark:text-zinc-300 flex items-center justify-between">
                          <span className="font-semibold text-white">🌾 {crop.name}</span>
                          <span className="text-[10px] font-mono bg-emerald-500/10 text-emerald-400 px-1.5 rounded-xs">
                            {crop.stage}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[10px] text-gray-400 dark:text-zinc-400 leading-normal pt-1 italic font-sans">
                      This hardware is general purpose. Assign it in "Crops &amp; Pests Tracker" to align live bio-feeding alerts.
                    </p>
                  )}
                </div>

              </div>

              {/* Complete Service Maintenance historic records ledger */}
              <div className="space-y-2 pt-2 border-t border-gray-100 dark:border-zinc-800">
                <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest font-bold block flex items-center gap-1">
                  <History size={11} className="text-amber-500" />
                  <span>Historic Maintenance Log ({historicalTasks.length})</span>
                </span>
                
                {historicalTasks.length === 0 ? (
                  <p className="text-[10px] text-gray-400 italic">No previous structural overhaul records found for this unit.</p>
                ) : (
                  <div className="max-h-24 overflow-y-auto space-y-1.5 pr-1 divide-y divide-zinc-100 dark:divide-zinc-850">
                    {historicalTasks.map((t, idx) => (
                      <div key={t.id || idx} className="pt-1.5 flex justify-between gap-2 text-[11px] font-mono">
                        <div className="space-y-0.5">
                          <p className="font-semibold text-zinc-800 dark:text-zinc-300 leading-tight truncate">{t.description}</p>
                          <span className="text-[9px] text-zinc-500 block">Mech: {t.technician} • {t.date}</span>
                        </div>
                        <span className="text-emerald-555 font-bold shrink-0">K {t.cost}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Log Quick mechanical work order/service form */}
              {canEdit && (
                <form onSubmit={(e) => handleAddWorkOrder(e, selectedAsset)} className="pt-2.5 border-t border-gray-105 dark:border-zinc-805 space-y-2.5">
                  <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest font-bold block flex items-center gap-1">
                    <Hammer size={12} className="text-emerald-500" />
                    <span>Spawning Repair Ticket Order</span>
                  </span>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <input 
                      type="text" 
                      placeholder="Technician/Crew"
                      required
                      value={techName}
                      onChange={e => setTechName(e.target.value)}
                      className="bg-gray-50 dark:bg-zinc-950 border border-gray-100 dark:border-zinc-800 rounded-lg p-2 text-xs text-white placeholder-zinc-500 outline-none w-full"
                    />
                    <input 
                      type="number" 
                      placeholder="Repair Cost (Kina)"
                      value={workCost}
                      onChange={e => setWorkCost(e.target.value)}
                      className="bg-gray-50 dark:bg-zinc-950 border border-gray-100 dark:border-zinc-800 rounded-lg p-2 text-xs text-white placeholder-zinc-500 outline-none w-full"
                    />
                  </div>

                  <input 
                    type="text" 
                    placeholder="Work description (e.g., Replaced solar sensor)"
                    required
                    value={workDesc}
                    onChange={e => setWorkDesc(e.target.value)}
                    className="bg-gray-50 dark:bg-zinc-950 border border-gray-100 dark:border-zinc-800 rounded-lg p-2 text-xs text-white placeholder-zinc-500 outline-none w-full"
                  />

                  <div className="flex items-center gap-2">
                    <input 
                      type="checkbox" 
                      id="toggleMaintCheck"
                      checked={toggleToMaint}
                      onChange={e => setToggleToMaint(e.target.checked)}
                      className="rounded border-gray-300 text-emerald-700 focus:ring-emerald-500 cursor-pointer text-xs"
                    />
                    <label htmlFor="toggleMaintCheck" className="text-[10px] font-medium text-gray-550 dark:text-zinc-400 select-none cursor-pointer">
                      Flag asset environment under active maintenance
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-1.5 rounded-lg text-[10px] transition-all cursor-pointer text-center font-mono"
                  >
                    Commit Work Order Log
                  </button>
                </form>
              )}

            </div>
          ) : (
            <div className="bg-white dark:bg-zinc-900 border border-dashed border-gray-100 dark:border-zinc-800 rounded-xl p-8 text-center text-xs text-gray-400 font-mono">
              <Info size={24} className="text-zinc-500 mx-auto mb-2" />
              <p>Select an asset from the co-op grid list to inspect performance diagnostic files, linked mechanical histories and deploy work order tickets.</p>
            </div>
          )}
        </div>

      </div>

      {/* QR Code Tag Presentation Modal Dialog */}
      {showQRModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white dark:bg-zinc-900 w-full max-w-sm rounded-xl overflow-hidden shadow-2xl p-6 border border-emerald-950 space-y-5 text-center">
            
            <div className="flex justify-between items-center pb-2 border-b border-gray-100 dark:border-zinc-800">
              <span className="text-xs font-mono font-bold text-emerald-800 dark:text-emerald-400 uppercase tracking-widest">Printable Barcode Asset Tag</span>
              <button onClick={() => setShowQRModal(null)} className="text-gray-400 text-xs hover:underline cursor-pointer">Close</button>
            </div>

            {/* Simulated printable sticker sheet */}
            <div className="bg-white text-zinc-900 border-2 border-dashed border-zinc-300 p-4 rounded-xl shadow-xs flex flex-col items-center select-none" id="printable-asset-sticker">
              <div className="font-mono text-[9px] font-bold text-emerald-800 tracking-widest uppercase">AGRICULTURAL REGULATION TAG</div>
              <div className="mt-1 font-sans font-bold text-sm text-zinc-800 leading-tight">{showQRModal.name}</div>
              <div className="text-[10px] text-zinc-400 font-mono mt-0.5">S/N: {showQRModal.serialNumber}</div>
              
              {qrBase64 ? (
                <img src={qrBase64} alt="QR Barcode" className="w-40 h-40 mt-3 border border-zinc-100 p-2 rounded-lg pointer-events-none" />
              ) : (
                <div className="w-40 h-40 bg-zinc-100 animate-pulse mt-3 rounded-lg flex items-center justify-center text-[10px] font-mono text-zinc-400">Generating Dynamic Tag...</div>
              )}

              <div className="w-full text-[9px] font-mono border-t border-zinc-100 mt-3 pt-2 text-zinc-400 flex justify-between">
                <span>ID: {showQRModal.id.slice(0, 10)}</span>
                <span>AGRITRACK PNG</span>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-2 text-xs">
              <button 
                onClick={() => window.print()}
                className="flex-1 bg-emerald-800 hover:bg-emerald-950 text-white font-semibold py-2 rounded-lg cursor-pointer transition-all"
              >
                Print Barcode Sticker
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Live Web Scanner Overlay if active */}
      {showScanner && (
        <QRScannerModal onClose={() => setShowScanner(false)} />
      )}

    </div>
  );
};
