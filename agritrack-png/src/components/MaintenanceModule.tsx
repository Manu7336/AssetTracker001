import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { MaintenanceTask, MaintenanceStatus } from "../types";
import { Search, Plus, CheckCircle, Wrench, Calendar, DollarSign, Clock, Trash } from "lucide-react";

export const MaintenanceModule: React.FC = () => {
  const { maintenance, assets, addMaintenance, updateMaintenance, updateAsset, profile } = useApp();
  const [showAddForm, setShowAddForm] = useState(false);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

  // Form states
  const [assetId, setAssetId] = useState("");
  const [date, setDate] = useState("");
  const [technician, setTechnician] = useState("");
  const [description, setDescription] = useState("");
  const [cost, setCost] = useState("");
  const [status, setStatus] = useState<MaintenanceStatus>("Scheduled");

  const canEdit = profile?.role === "Admin" || profile?.role === "Manager";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assetId || !date || !technician || !description) return;

    await addMaintenance({
      assetId,
      date,
      technician,
      description,
      cost: parseFloat(cost) || 0,
      status
    });

    // Automatically flag the Asset status to "Maintenance" if ticket is active
    if (status === "In Progress" || status === "Scheduled") {
      await updateAsset(assetId, { status: "Maintenance" });
    }

    // Reset
    setAssetId("");
    setDate("");
    setTechnician("");
    setDescription("");
    setCost("");
    setShowAddForm(false);
  };

  // Complete maintenance task helper
  const handleCompleteTask = async (task: MaintenanceTask) => {
    await updateMaintenance(task.id, { status: "Completed" });
    // Restore asset back to Active status
    await updateAsset(task.assetId, { status: "Active", lastServiceDate: new Date().toISOString().split("T")[0] });
  };

  const filteredTasks = maintenance.filter(t => {
    const asset = assets.find(a => a.id === t.assetId);
    const matchesSearch = t.technician.toLowerCase().includes(search.toLowerCase()) || 
                          t.description.toLowerCase().includes(search.toLowerCase()) ||
                          (asset && asset.name.toLowerCase().includes(search.toLowerCase()));
    
    const matchesStatus = filterStatus === "All" || t.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      
      {/* Header Panel */}
      <div className="flex justify-between items-center bg-white dark:bg-zinc-900 px-5 py-4 border border-gray-100 dark:border-zinc-800 rounded-xl shadow-xs transition-colors">
        <div>
          <h3 className="text-base font-bold text-gray-800 dark:text-gray-100 font-sans">Maintenance Journal ({maintenance.length})</h3>
          <p className="text-xs text-gray-500 dark:text-zinc-400 font-mono mt-0.5">Scheduling logs, calibration dockets, vehicle overhauls, and budget tracking.</p>
        </div>
        {canEdit && (
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            id="log-repair-btn"
            className="bg-emerald-800 hover:bg-emerald-950 text-white font-medium text-xs px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
          >
            <Plus size={14} />
            <span>Open Maintenance Docket</span>
          </button>
        )}
      </div>

      {/* Ticket Adding Form */}
      {showAddForm && (
        <div className="bg-white dark:bg-zinc-900 border border-emerald-100 dark:border-zinc-800 rounded-xl p-5 shadow-sm transition-all animate-in slide-in-from-top-4">
          <div className="flex justify-between items-center border-b border-gray-100 dark:border-zinc-800 pb-3 mb-4">
            <span className="text-xs font-mono font-bold text-emerald-800 dark:text-emerald-400 uppercase tracking-widest">Schedule System Servicing</span>
            <button onClick={() => setShowAddForm(false)} className="text-gray-400 text-xs hover:underline cursor-pointer">Cancel</button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-gray-600 dark:text-zinc-400 font-mono font-medium">Select target Asset</label>
                <select
                  required
                  value={assetId}
                  onChange={e => setAssetId(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-800 rounded-lg bg-gray-50/50 dark:bg-zinc-950 text-gray-800 dark:text-gray-200 outline-none"
                >
                  <option value="">-- Choose Asset from Registry --</option>
                  {assets.map(a => (
                    <option key={a.id} value={a.id}>{a.name} (S/N: {a.serialNumber})</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-gray-600 dark:text-zinc-400 font-mono font-medium">Technician / Engineering Firm</label>
                <input 
                  type="text" 
                  placeholder="e.g. Lae Heavy Engineering Corp"
                  required
                  value={technician}
                  onChange={e => setTechnician(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-800 rounded-lg bg-gray-50/50 dark:bg-zinc-950 text-gray-800 dark:text-gray-200 outline-none" 
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-gray-600 dark:text-zinc-400 font-mono font-medium">Maintenance Date</label>
                <input 
                  type="date" 
                  required
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-800 rounded-lg bg-gray-50/50 dark:bg-zinc-950 text-gray-800 dark:text-gray-200 outline-none" 
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-gray-600 dark:text-zinc-400 font-mono font-medium">Repair Cost Estimate (PGK Kina)</label>
                <input 
                  type="number" 
                  placeholder="e.g. 1500"
                  value={cost}
                  onChange={e => setCost(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-800 rounded-lg bg-gray-50/50 dark:bg-zinc-950 text-gray-800 dark:text-gray-200 outline-none font-mono" 
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-gray-600 dark:text-zinc-400 font-mono font-medium">Working Stage Status</label>
                <select
                  value={status}
                  onChange={e => setStatus(e.target.value as MaintenanceStatus)}
                  className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-800 rounded-lg bg-gray-50/50 dark:bg-zinc-950 text-gray-800 dark:text-gray-200 outline-none"
                >
                  <option value="Scheduled">Scheduled Advisory</option>
                  <option value="In Progress">Active repair / shop</option>
                  <option value="Completed">Completed and functional</option>
                  <option value="Cancelled">Cancelled ticket</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-gray-600 dark:text-zinc-400 font-mono font-medium">Engineering Task Description</label>
              <textarea
                placeholder="Diagnostic readings, oil type used, cooling fan replacement details, seal replacements..."
                required
                value={description}
                onChange={e => setDescription(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-800 rounded-lg bg-gray-50/50 dark:bg-zinc-950 text-gray-800 dark:text-gray-200 outline-none" 
              />
            </div>

            <div>
              <button
                type="submit"
                className="w-full bg-emerald-800 hover:bg-emerald-950 text-white font-semibold py-2.5 rounded-lg transition-all cursor-pointer shadow-xs font-sans"
              >
                Assemble & Commit Servicing Record
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Query controls */}
      <div className="flex flex-col sm:flex-row gap-3 bg-white dark:bg-zinc-900 p-3.5 rounded-xl border border-gray-100 dark:border-zinc-800 transition-colors">
        <div className="relative flex-1 text-xs">
          <Search className="absolute left-3 top-2.5 text-gray-400" size={15} />
          <input 
            type="text" 
            placeholder="Search tickets by technician, parts or asset designation..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full h-9 pl-9 pr-4 bg-gray-50/70 dark:bg-zinc-950 border border-gray-100 dark:border-zinc-800 rounded-lg outline-none text-gray-755 dark:text-zinc-200 text-xs"
          />
        </div>
        
        <select
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}
          className="px-3 h-9 bg-gray-50/70 dark:bg-zinc-950 border border-gray-100 dark:border-zinc-800 rounded-lg outline-none text-gray-705 dark:text-zinc-200 text-xs font-mono"
        >
          <option value="All">All Working Stages</option>
          <option value="Scheduled">Scheduled</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      {/* Tickets grid */}
      {filteredTasks.length === 0 ? (
        <div className="bg-white dark:bg-zinc-900 py-16 border border-gray-100 dark:border-zinc-800 rounded-xl text-center text-xs text-gray-400 font-mono transition-colors">
          No maintenance tasks filed matching this query criteria.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredTasks.map((task) => {
            const assetName = assets.find(a => a.id === task.assetId)?.name || "Not registered";
            return (
              <div 
                key={task.id}
                className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-850 p-5 rounded-xl shadow-xs flex flex-col md:flex-row justify-between gap-5 transition-colors"
              >
                <div className="flex-1 space-y-3">
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-mono font-bold ${
                      task.status === "Completed" ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400" :
                      task.status === "In Progress" ? "bg-amber-50 text-amber-800 dark:bg-amber-955 dark:text-amber-400 animate-pulse" :
                      "bg-gray-100 text-gray-700 dark:bg-zinc-800 dark:text-zinc-300"
                    }`}>
                      {task.status}
                    </span>
                    
                    <span className="text-xs font-bold text-gray-800 dark:text-zinc-250">
                      Servicing: {assetName}
                    </span>
                  </div>

                  <p className="text-xs text-gray-605 dark:text-zinc-400 font-sans leading-relaxed">
                    <strong>Scope:</strong> {task.description}
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-[11px] text-gray-400 font-mono pt-1">
                    <p className="flex items-center gap-1">
                      <Calendar size={12} />
                      <span>{task.date}</span>
                    </p>
                    <p className="flex items-center gap-1">
                      <Wrench size={12} />
                      <span className="truncate">{task.technician}</span>
                    </p>
                    <p className="flex items-center gap-1">
                      <DollarSign size={12} />
                      <span className="text-amber-600 font-bold">PGK K{task.cost.toLocaleString()}</span>
                    </p>
                    <p className="text-[10px]">
                      <span>ID: {task.id.slice(0, 8)}</span>
                    </p>
                  </div>
                </div>

                {/* Approvals layout */}
                {canEdit && task.status !== "Completed" && task.status !== "Cancelled" && (
                  <div className="flex items-center">
                    <button
                      onClick={() => handleCompleteTask(task)}
                      id={`complete-task-btn-${task.id}`}
                      className="w-full md:w-auto bg-emerald-800 hover:bg-emerald-950 text-white font-medium text-xs px-4 py-2 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs font-sans whitespace-nowrap"
                    >
                      <CheckCircle size={14} />
                      <span>Close Repair/Com</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};
