import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Download, Printer, TrendingDown, Clipboard, Award, ShieldAlert } from "lucide-react";

export const ReportsModule: React.FC = () => {
  const { assets, livestock, farms, maintenance } = useApp();
  const [activeReport, setActiveReport] = useState<"assets" | "livestock" | "farms">("assets");

  // --- 1. ASSET REPORT DATA CALCULATIONS ---
  const totalPurchaseCost = assets.reduce((sum, a) => sum + (a.purchaseCost || 0), 0);
  const totalCurrentValue = assets.reduce((sum, a) => sum + (a.currentValue || 0), 0);
  const totalDepreciation = totalPurchaseCost - totalCurrentValue;
  const totalMaintenanceCost = maintenance.reduce((sum, m) => sum + (m.cost || 0), 0);

  // Generate depreciation list for CSV
  const handleExportAssetsCSV = () => {
    let headers = "Asset ID,Asset Name,Category,Purchase Cost (PGK),Current Value (PGK),Depreciation (PGK),Condition,Status\n";
    let rows = assets.map(a => 
      `"${a.id.slice(0,8)}","${a.name}","${a.category}",${a.purchaseCost},${a.currentValue},${a.purchaseCost - a.currentValue},"${a.condition}","${a.status}"`
    ).join("\n");
    
    downloadCSV("asset_register_report_png.csv", headers + rows);
  };

  // --- 2. LIVESTOCK REPORT CALCULATIONS ---
  const countCattle = livestock.filter(l => l.category === "Cattle").length;
  const countPigs = livestock.filter(l => l.category === "Pigs").length;
  const countGoats = livestock.filter(l => l.category === "Goats").length;
  const countSheep = livestock.filter(l => l.category === "Sheep").length;
  const countPoultry = livestock.filter(l => l.category === "Poultry").length;

  // Births calculation (specimen born in last 12 months)
  const countBirths = livestock.filter(l => {
    if (!l.birthDate) return false;
    const bDate = new Date(l.birthDate);
    const oneYearAgo = new Date();
    oneYearAgo.setMonth(oneYearAgo.getMonth() - 12);
    return bDate >= oneYearAgo;
  }).length;

  const countSick = livestock.filter(l => l.healthStatus === "Sick" || l.healthStatus === "Quarantined").length;
  const vaccinatedCount = livestock.filter(l => l.vaccinationRecords && l.vaccinationRecords.length > 0).length;

  const handleExportLivestockCSV = () => {
    let headers = "Animal ID,Category,Breed,Sex,Weight (kg),Paddock,Health Status,Vaccinations Count,RFID Tag\n";
    let rows = livestock.map(l => 
      `"${l.id.slice(0,8)}","${l.category}","${l.breed}","${l.sex}",${l.weight},"${l.paddock}","${l.healthStatus}",${l.vaccinationRecords ? l.vaccinationRecords.length : 0},"${l.rfidTag || "None"}"`
    ).join("\n");
    
    downloadCSV("livestock_register_report_png.csv", headers + rows);
  };

  // --- 3. FARM PERFORMANCE REPORT CALCULATIONS ---
  const countFarmsByProv = farms.reduce((acc, f) => {
    acc[f.province] = (acc[f.province] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const provChartData = Object.keys(countFarmsByProv).map(p => ({
    province: p,
    "Farms Count": countFarmsByProv[p]
  }));

  const totalLandSize = farms.reduce((sum, f) => sum + (f.size || 0), 0);

  const handleExportFarmsCSV = () => {
    let headers = "Farm ID,Farm Name,Province,District,Scale Size (Hectares),Owner,Type\n";
    let rows = farms.map(f => 
      `"${f.id.slice(0,8)}","${f.name}","${f.province}","${f.district}",${f.size},"${f.owner}","${f.type}"`
    ).join("\n");
    
    downloadCSV("farms_distribution_report_png.csv", headers + rows);
  };

  // Generic client-side CSV trigger working 100% inside sandboxed iframe!
  const downloadCSV = (fileName: string, content: string) => {
    const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-elegant-card px-5 py-4 border border-emerald-900/25 rounded-xl shadow-xs gap-4 transition-colors">
        <div>
          <h3 className="text-base font-bold text-white font-sans">Corporate Reports Ledger</h3>
          <p className="text-xs text-zinc-400 font-mono mt-0.5">Asset registers, herd diagnostics, and land scale performance stats.</p>
        </div>
        
        {/* Toggle subcategories */}
        <div className="flex bg-elegant-panel p-1.5 rounded-lg border border-emerald-900/25 text-xs font-mono h-9">
          <button
            onClick={() => setActiveReport("assets")}
            className={`px-3.5 py-0.5 rounded cursor-pointer ${activeReport === "assets" ? "bg-emerald-500 text-black font-bold shadow-xs" : "text-zinc-400 hover:text-white"}`}
          >
            Assets
          </button>
          <button
            onClick={() => setActiveReport("livestock")}
            className={`px-3.5 py-0.5 rounded cursor-pointer ${activeReport === "livestock" ? "bg-emerald-500 text-black font-bold shadow-xs" : "text-zinc-400 hover:text-white"}`}
          >
            Livestock
          </button>
          <button
            onClick={() => setActiveReport("farms")}
            className={`px-3.5 py-0.5 rounded cursor-pointer ${activeReport === "farms" ? "bg-emerald-500 text-black font-bold shadow-xs" : "text-zinc-400 hover:text-white"}`}
          >
            Farms
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Statistics breakdown / Audited file sheet */}
        <div className="lg:col-span-2 bg-elegant-card border border-emerald-900/25 rounded-xl p-5 shadow-xs space-y-6 transition-colors" id="reports-print-window">
          
          <div className="flex justify-between items-center pb-4 border-b border-emerald-900/15">
            <div>
              <span className="text-[10px] font-mono bg-amber-500/10 text-amber-400 border border-amber-550/20 px-2 py-0.5 rounded-full uppercase font-bold">
                AUDITED STATS FILE — {activeReport.toUpperCase()}
              </span>
              <h4 className="text-sm font-bold text-white mt-2 font-sans">
                {activeReport === "assets" && "Equipment Depreciation & Repair Auditing"}
                {activeReport === "livestock" && "Herd Veterinary, Vaccine Coverage & Progeny Rates"}
                {activeReport === "farms" && "Regional Boundary Plots & Cultivation Scaling"}
              </h4>
            </div>
            
            <div className="flex gap-2">
              <button 
                onClick={() => window.print()}
                className="p-1.5 bg-elegant-panel hover:bg-zinc-800 text-slate-350 rounded border border-emerald-900/20 cursor-pointer text-xs flex items-center gap-1 font-mono"
                title="Print detailed page view to PDF report"
              >
                <Printer size={13} />
                <span>PDF Print</span>
              </button>
              
              <button 
                onClick={
                  activeReport === "assets" ? handleExportAssetsCSV : 
                  activeReport === "livestock" ? handleExportLivestockCSV : 
                  handleExportFarmsCSV
                }
                id="export-csv-btn"
                className="p-1.5 bg-emerald-500 hover:bg-emerald-600 text-black font-semibold rounded cursor-pointer text-xs flex items-center gap-1 font-sans shadow-xs transition-colors"
                title="Download spreadsheet report directly"
              >
                <Download size={13} />
                <span>Export Excel/CSV</span>
              </button>
            </div>
          </div>

          {/* ASSET METRICS BLOCK */}
          {activeReport === "assets" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
                <div className="bg-elegant-panel border border-emerald-900/15 p-4 rounded-xl">
                  <p className="text-zinc-500 uppercase tracking-wider text-[10px]">Combined Book Value</p>
                  <p className="text-lg font-bold text-white mt-2">PGK K{totalPurchaseCost.toLocaleString()}</p>
                </div>
                <div className="bg-elegant-panel border border-emerald-900/15 p-4 rounded-xl">
                  <p className="text-zinc-500 uppercase tracking-wider text-[10px]">Inspected Worth</p>
                  <p className="text-lg font-bold text-emerald-400 mt-2">PGK K{totalCurrentValue.toLocaleString()}</p>
                </div>
                <div className="bg-elegant-panel border border-emerald-900/15 p-4 rounded-xl">
                  <p className="text-zinc-500 uppercase tracking-wider text-[10px]">Real Depreciation</p>
                  <p className="text-lg font-bold text-amber-500 mt-2">PGK K{totalDepreciation.toLocaleString()}</p>
                </div>
              </div>

              <div className="space-y-3">
                <span className="text-[10px] font-mono font-bold tracking-wider text-gray-400 uppercase block">Asset Depreciation Ledger</span>
                <div className="border border-gray-50 dark:border-zinc-850 rounded-lg overflow-hidden text-xs">
                  <table className="w-full text-left font-sans">
                    <thead className="bg-gray-50 dark:bg-zinc-950 text-gray-400 text-[10px] uppercase font-mono border-b border-gray-50 dark:border-zinc-850">
                      <tr>
                        <th className="p-3">Asset</th>
                        <th className="p-3">Purchase (PGK)</th>
                        <th className="p-3">Current Worth (PGK)</th>
                        <th className="p-3">Depreciation</th>
                        <th className="p-3 text-right">State</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 dark:divide-zinc-850 font-mono text-gray-600 dark:text-zinc-400">
                      {assets.map(a => (
                        <tr key={a.id} className="hover:bg-gray-50/30 dark:hover:bg-zinc-950/20">
                          <td className="p-3 font-sans font-semibold text-gray-800 dark:text-zinc-300">{a.name}</td>
                          <td className="p-3">K{a.purchaseCost.toLocaleString()}</td>
                          <td className="p-3 text-emerald-700">K{a.currentValue.toLocaleString()}</td>
                          <td className="p-3 text-amber-700">K{(a.purchaseCost - a.currentValue).toLocaleString()}</td>
                          <td className="p-3 text-right font-sans">{a.condition}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* LIVESTOCK METRICS BLOCK */}
          {activeReport === "livestock" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono">
                <div className="bg-gray-50/50 dark:bg-zinc-950 border border-gray-50 dark:border-zinc-850 p-4 rounded-xl">
                  <p className="text-gray-400 uppercase tracking-wider text-[10px]">Head count</p>
                  <p className="text-lg font-bold text-gray-850 dark:text-zinc-100 mt-2">{livestock.length}</p>
                </div>
                <div className="bg-gray-50/50 dark:bg-zinc-950 border border-gray-50 dark:border-zinc-850 p-4 rounded-xl">
                  <p className="text-gray-400 uppercase tracking-wider text-[10px]">Births &lt;1 Year</p>
                  <p className="text-lg font-bold text-emerald-600 mt-2">+{countBirths} calf</p>
                </div>
                <div className="bg-gray-50/50 dark:bg-zinc-950 border border-gray-50 dark:border-zinc-850 p-4 rounded-xl">
                  <p className="text-gray-400 uppercase tracking-wider text-[10px]">Ailment Quarantines</p>
                  <p className="text-lg font-bold text-red-600 mt-2">{countSick} alert</p>
                </div>
                <div className="bg-gray-50/50 dark:bg-zinc-950 border border-gray-50 dark:border-zinc-850 p-4 rounded-xl">
                  <p className="text-gray-400 uppercase tracking-wider text-[10px]">Vaccinated</p>
                  <p className="text-lg font-bold text-blue-600 mt-2">{vaccinatedCount} head</p>
                </div>
              </div>

              <div className="space-y-3">
                <span className="text-[10px] font-mono font-bold tracking-wider text-gray-400 uppercase block">Herds Census Summary</span>
                <div className="border border-gray-50 dark:border-zinc-850 rounded-lg overflow-hidden text-xs">
                  <table className="w-full text-left font-sans">
                    <thead className="bg-gray-50 dark:bg-zinc-950 text-gray-400 text-[10px] uppercase font-mono border-b border-gray-50 dark:border-zinc-850">
                      <tr>
                        <th className="p-3">Category</th>
                        <th className="p-3">Population</th>
                        <th className="p-3">Vaccinated Head</th>
                        <th className="p-3">Average Specimen Weight</th>
                        <th className="p-3 text-right">Dosing Costs (PGK)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50 dark:divide-zinc-850 font-mono text-gray-600 tracking-tight dark:text-zinc-450">
                      {["Cattle", "Pigs", "Goats", "Sheep", "Poultry"].map(cat => {
                        const population = livestock.filter(l => l.category === cat);
                        const vcs = population.filter(l => l.vaccinationRecords && l.vaccinationRecords.length > 0).length;
                        const avgW = population.length > 0 ? (population.reduce((sum, n) => sum + n.weight, 0) / population.length).toFixed(1) : 0;
                        const vetCost = population.reduce((sum, n) => {
                          const costSum = n.medicalTreatments ? n.medicalTreatments.reduce((ms, k) => ms + k.cost, 0) : 0;
                          return sum + costSum;
                        }, 0);
                        return (
                          <tr key={cat} className="hover:bg-gray-50/35 dark:hover:bg-zinc-950/20">
                            <td className="p-3 font-sans font-semibold text-gray-800 dark:text-zinc-300">{cat}</td>
                            <td className="p-3 font-bold">{population.length} head</td>
                            <td className="p-3">{vcs} vaccinated</td>
                            <td className="p-3">{avgW} kg</td>
                            <td className="p-3 text-right text-yellow-600 font-bold">K {vetCost.toLocaleString()}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* FARMS METRICS BLOCK */}
          {activeReport === "farms" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
                <div className="bg-gray-50/50 dark:bg-zinc-950 border border-gray-50 dark:border-zinc-850 p-4 rounded-xl">
                  <p className="text-gray-400 uppercase tracking-wider text-[10px]">Total Cultivation Boundary</p>
                  <p className="text-lg font-bold text-emerald-800 dark:text-emerald-400 mt-2">{totalLandSize.toLocaleString()} Hectares</p>
                </div>
                <div className="bg-gray-50/50 dark:bg-zinc-950 border border-gray-50 dark:border-zinc-850 p-4 rounded-xl">
                  <p className="text-gray-400 uppercase tracking-wider text-[10px]">Average Farm Station Size</p>
                  <p className="text-lg font-bold text-gray-805 dark:text-zinc-250 mt-2">
                    {farms.length > 0 ? (totalLandSize / farms.length).toFixed(1) : 0} Ha
                  </p>
                </div>
              </div>

              {provChartData.length > 0 && (
                <div className="bg-gray-50/40 dark:bg-zinc-950/20 p-5 rounded-lg border border-gray-50/40 dark:border-zinc-850/50">
                  <span className="text-[10px] font-mono font-bold tracking-wider text-gray-400 uppercase block mb-4">Regional Station density</span>
                  <div className="h-44">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={provChartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                        <XAxis dataKey="province" fontSize={9} stroke="#a1a1aa" tickLine={false} />
                        <YAxis fontSize={9} stroke="#a1a1aa" tickLine={false} />
                        <Tooltip />
                        <Bar dataKey="Farms Count" fill="#047857" radius={[2, 2, 0, 0]} barSize={30} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </div>
          )}

        </div>

        {/* Diagnostic Audit panels */}
        <div className="bg-elegant-card border border-emerald-900/25 rounded-xl p-5 shadow-xs h-fit transition-colors">
          <div className="flex justify-between items-center pb-4 border-b border-emerald-900/15 mb-4">
            <div>
              <h4 className="text-xs font-mono font-bold tracking-widest text-zinc-500 uppercase">Verification & ISO</h4>
              <p className="text-[10px] text-zinc-500 font-mono mt-0.5">Automated certification checks.</p>
            </div>
            <Award size={16} className="text-amber-500" />
          </div>

          <div className="space-y-4 text-xs font-sans">
            
            {/* Cert 1 */}
            <div className="flex gap-2.5 items-start p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-400">
              <Clipboard size={16} className="text-emerald-400 mt-0.5 flex-shrink-0" />
              <div>
                <span className="font-bold text-slate-200">National Veterinary Coverage</span>
                <p className="text-[11px] text-zinc-400 mt-1 leading-relaxed">
                  {vaccinatedCount} of {livestock.length} animals currently carry legal anthrax and swine-fever vaccinations records.
                </p>
              </div>
            </div>

            {/* Cert 2 */}
            <div className={`flex gap-2.5 items-start p-3 rounded-lg border ${
              countSick > 0 
                ? "bg-amber-500/10 border-amber-550/20 text-amber-400" 
                : "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
            }`}>
              <ShieldAlert size={16} className="mt-0.5 flex-shrink-0" />
              <div>
                <span className="font-bold text-slate-200">Sickness Advisory Quotas</span>
                <p className="text-[11px] text-zinc-400 mt-1 leading-relaxed">
                  {countSick > 0 
                    ? `Warning: ${countSick} quarantines require immediate paddock segregation audits and medication dosing.`
                    : "Excellent: Zero active quarantine/sickness alerts registered across co-op farms."
                  }
                </p>
              </div>
            </div>

            {/* Cert 3 */}
            <div className="flex gap-2.5 items-start p-3 bg-elegant-panel border border-emerald-900/15 rounded-lg text-zinc-400">
              <TrendingDown size={16} className="text-zinc-500 mt-0.5 flex-shrink-0" />
              <div>
                <span className="font-bold text-slate-200">Combined Maintenance Expenditures</span>
                <p className="text-[11px] text-zinc-400 mt-1 leading-relaxed">
                  Year-to-date equipment maintenance payouts: <strong>PGK K{totalMaintenanceCost.toLocaleString()}</strong>. Ensure next service alerts are documented.
                </p>
              </div>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
};
