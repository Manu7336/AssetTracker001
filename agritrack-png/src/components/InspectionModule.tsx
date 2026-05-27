import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { Inspection } from "../types";
import { Plus, List, MapPin, Clipboard, ClipboardCheck, Clock, ShieldAlert, CheckCircle, Search } from "lucide-react";

export const InspectionModule: React.FC = () => {
  const { inspections, farms, assets, livestock, addInspection, profile } = useApp();
  const [showAddForm, setShowAddForm] = useState(false);
  const [search, setSearch] = useState("");
  const [targetType, setTargetType] = useState<"farm" | "asset" | "livestock">("farm");
  const [targetId, setTargetId] = useState("");
  const [notes, setNotes] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [coords, setCoords] = useState<{ lat: number; lng: number }>({ lat: -6.7303, lng: 146.9969 });
  const [gpsLoading, setGpsLoading] = useState(false);

  // Trigger web GPS lock on initialization
  useEffect(() => {
    if (showAddForm) {
      setGpsLoading(true);
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            setCoords({
              lat: position.coords.latitude,
              lng: position.coords.longitude
            });
            setGpsLoading(false);
          },
          (err) => {
            console.warn("Could not retrieve GPS coordinates automatically", err);
            // Fallback to Lae Morobe coordinates
            setCoords({ lat: -6.7303, lng: 146.9969 });
            setGpsLoading(false);
          }
        );
      } else {
        setGpsLoading(false);
      }
    }
  }, [showAddForm]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetId || !notes) return;

    // Resolve human-readable target name
    let targetName = "";
    if (targetType === "farm") {
      targetName = farms.find(f => f.id === targetId)?.name || "Farm";
    } else if (targetType === "asset") {
      targetName = assets.find(a => a.id === targetId)?.name || "Asset";
    } else {
      const match = livestock.find(l => l.id === targetId);
      targetName = match ? `${match.category} - ${match.breed} (#${match.qrTag})` : "Livestock";
    }

    await addInspection({
      targetId,
      targetType,
      targetName,
      submittedById: profile?.id || "unknown",
      submittedByName: profile?.name || "Field Staff",
      notes,
      latitude: coords.lat,
      longitude: coords.lng,
      photoUrl: photoUrl || undefined
    });

    // Reset
    setNotes("");
    setPhotoUrl("");
    setTargetId("");
    setShowAddForm(false);
  };

  const filteredInspections = inspections.filter(i => {
    const matchesSearch = i.targetName.toLowerCase().includes(search.toLowerCase()) || 
                          i.notes.toLowerCase().includes(search.toLowerCase()) || 
                          i.submittedByName.toLowerCase().includes(search.toLowerCase());
    return matchesSearch;
  });

  return (
    <div className="space-y-6">
      
      {/* Header Panel */}
      <div className="flex justify-between items-center bg-white dark:bg-zinc-900 px-5 py-4 border border-gray-100 dark:border-zinc-800 rounded-xl shadow-xs transition-colors">
        <div>
          <h3 className="text-base font-bold text-gray-800 dark:text-gray-100 font-sans">Field Inspections Log ({inspections.length})</h3>
          <p className="text-xs text-gray-500 dark:text-zinc-400 font-mono mt-0.5">Physical property evaluations, cattle body checks, and site boundary logs.</p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          id="log-inspection-btn"
          className="bg-emerald-800 hover:bg-emerald-950 text-white font-medium text-xs px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
        >
          <Plus size={14} />
          <span>New Inspection Report</span>
        </button>
      </div>

      {/* Adding Form */}
      {showAddForm && (
        <div className="bg-white dark:bg-zinc-900 border border-emerald-100 dark:border-zinc-800 rounded-xl p-5 shadow-sm transition-all animate-in slide-in-from-top-4">
          <div className="flex justify-between items-center border-b border-gray-100 dark:border-zinc-800 pb-3 mb-4">
            <span className="text-xs font-mono font-bold text-emerald-800 dark:text-emerald-400 uppercase tracking-widest">Assemble Inspection dossier</span>
            <button onClick={() => setShowAddForm(false)} className="text-gray-400 text-xs hover:underline cursor-pointer font-sans">Close</button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-gray-600 dark:text-zinc-400 font-mono font-medium">Evaluation target Type</label>
                <select
                  value={targetType}
                  onChange={e => {
                    setTargetType(e.target.value as any);
                    setTargetId(""); // Reset selection
                  }}
                  className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-800 rounded-lg bg-gray-50/50 dark:bg-zinc-950 text-gray-800 dark:text-gray-200 outline-none"
                >
                  <option value="farm">Farm Station Boundary check</option>
                  <option value="asset">Machinery / Solar Equipment audit</option>
                  <option value="livestock">Livestock Head & health vetting</option>
                </select>
              </div>

              {/* Dynamic Target Picker */}
              <div className="space-y-1.5">
                <label className="text-gray-600 dark:text-zinc-400 font-mono font-medium">Select specific item</label>
                <select
                  required
                  value={targetId}
                  onChange={e => setTargetId(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-800 rounded-lg bg-gray-50/50 dark:bg-zinc-950 text-gray-800 dark:text-gray-200 outline-none"
                >
                  <option value="">-- Address Select Target --</option>
                  
                  {targetType === "farm" && farms.map(f => (
                    <option key={f.id} value={f.id}>{f.name} ({f.province})</option>
                  ))}

                  {targetType === "asset" && assets.map(a => (
                    <option key={a.id} value={a.id}>{a.name} (S/N: {a.serialNumber})</option>
                  ))}

                  {targetType === "livestock" && livestock.map(l => (
                    <option key={l.id} value={l.id}>{l.category} - {l.breed} (Tag: #{l.qrTag})</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-gray-600 dark:text-zinc-400 font-mono font-medium">Optional Photo URL (snapshot)</label>
                <input 
                  type="text" 
                  placeholder="e.g. https://images.unsplash.com/photo-example..."
                  value={photoUrl}
                  onChange={e => setPhotoUrl(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-800 rounded-lg bg-gray-50/50 dark:bg-zinc-950 text-gray-800 dark:text-gray-200 outline-none" 
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-gray-600 dark:text-zinc-400 font-mono font-medium">Geospatial Coordinates GPS</label>
                <div className="flex h-9 items-center gap-1.5 bg-gray-50/50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 px-3 rounded-lg text-gray-700 dark:text-gray-300 font-mono">
                  <MapPin size={13} className="text-emerald-700 flex-shrink-0 animate-bounce" />
                  <span>
                    {gpsLoading ? "Acquiring GPS fix..." : `${coords.lat.toFixed(5)}°, ${coords.lng.toFixed(5)}°`}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-gray-600 dark:text-zinc-400 font-mono font-medium">Checklist Notes & Observations</label>
              <textarea
                placeholder="Declare any visible damage, weight levels, crop rust spots, hydration status or paddock erosion factors..."
                required
                value={notes}
                onChange={e => setNotes(e.target.value)}
                rows={4}
                className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-800 rounded-lg bg-gray-50/50 dark:bg-zinc-950 text-gray-800 dark:text-gray-200 outline-none" 
              />
            </div>

            <div className="pt-1.5">
              <button
                type="submit"
                className="w-full bg-emerald-800 hover:bg-emerald-950 text-white font-semibold py-2.5 rounded-lg transition-all cursor-pointer shadow-xs font-sans"
              >
                Log Physical Field Inspection
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Filter search bar */}
      <div className="relative text-xs">
        <Search className="absolute left-3 top-2.5 text-gray-400" size={15} />
        <input 
          type="text" 
          placeholder="Filter inspections by item name, notes index, or submitted officer..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full h-9 pl-9 pr-4 bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 rounded-lg outline-none text-gray-755 dark:text-zinc-200 text-xs transition-colors"
        />
      </div>

      {/* List feed */}
      {filteredInspections.length === 0 ? (
        <div className="bg-white dark:bg-zinc-900 py-16 border border-gray-100 dark:border-zinc-800 rounded-xl text-center text-xs text-gray-400 font-mono transition-colors">
          No field inspections recorded yet. Submit checkups first.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredInspections.map((insp) => (
            <div 
              key={insp.id}
              className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-850 p-5 rounded-xl shadow-xs space-y-4 hover:scale-[1.005] transition-all duration-155"
            >
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] font-mono bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                    {insp.targetType} Inspection
                  </span>
                  <h4 className="text-sm font-bold text-gray-800 dark:text-zinc-200 mt-2">{insp.targetName}</h4>
                </div>
                <div className="w-8 h-8 rounded-full bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 flex items-center justify-center flex-shrink-0">
                  <ClipboardCheck size={16} />
                </div>
              </div>

              {/* Photos check */}
              {insp.photoUrl && (
                <div className="w-full h-36 border border-gray-50 rounded-lg overflow-hidden relative">
                  <img src={insp.photoUrl} alt="Inspection snap" className="w-full h-full object-cover" />
                </div>
              )}

              <p className="text-xs text-gray-655 dark:text-zinc-400 leading-relaxed font-sans bg-gray-50/50 dark:bg-zinc-950 p-3 rounded-lg border border-gray-50/60 dark:border-zinc-850/50">
                <strong>Findings:</strong> {insp.notes}
              </p>

              <div className="flex flex-col sm:flex-row gap-2 border-t border-gray-50 dark:border-zinc-800 pt-3 text-[10px] font-mono text-gray-400 justify-between items-start sm:items-center">
                <p className="flex items-center gap-1.5">
                  <Clock size={11} className="flex-shrink-0" />
                  <span>{new Date(insp.timestamp).toLocaleString()}</span>
                </p>
                <div className="flex justify-between w-full sm:w-auto gap-4">
                  <p className="flex items-center gap-0.5">
                    <MapPin size={11} className="flex-shrink-0 text-emerald-700" />
                    <span>GPS: {insp.latitude.toFixed(3)}°, {insp.longitude.toFixed(3)}°</span>
                  </p>
                  <span>Inspector: {insp.submittedByName}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};
