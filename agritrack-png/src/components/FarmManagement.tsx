import React, { useState } from "react";
import { useApp } from "../context/AppContext";
import { Farm, FarmType } from "../types";
import { Plus, List, MapPin, Eye, Key, Map, Search, Trash } from "lucide-react";

// Standard coordinates for major PNG towns to help users pre-fill GPS
const PNG_PROVINCES_CENTERS: Record<string, { lat: number; lng: number }> = {
  "Morobe (Lae)": { lat: -6.7303, lng: 146.9969 },
  "Western Highlands (Mt Hagen)": { lat: -5.8622, lng: 144.2255 },
  "East New Britain (Kokopo)": { lat: -4.3414, lng: 152.2713 },
  "Central (Port Moresby)": { lat: -9.4438, lng: 147.1803 },
  "Eastern Highlands (Goroka)": { lat: -6.0833, lng: 145.3833 },
  "Madang (Madang)": { lat: -5.2227, lng: 145.7925 },
  "East Sepik (Wewak)": { lat: -3.5500, lng: 143.6333 },
  "Bougainville (Buka)": { lat: -5.4242, lng: 155.0805 }
};

export const FarmManagement: React.FC = () => {
  const { farms, addFarm, profile } = useApp();
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedFarm, setSelectedFarm] = useState<Farm | null>(null);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<string>("All");

  // Form states
  const [name, setName] = useState("");
  const [province, setProvince] = useState("Morobe (Lae)");
  const [district, setDistrict] = useState("");
  const [size, setSize] = useState("");
  const [latitude, setLatitude] = useState("-6.7303");
  const [longitude, setLongitude] = useState("146.9969");
  const [owner, setOwner] = useState(profile?.name || "");
  const [type, setType] = useState<FarmType>("Livestock");

  const canEdit = profile?.role === "Admin" || profile?.role === "Manager";

  // Handles updating GPS values automatically when selection changes
  const handleProvinceChange = (prov: string) => {
    setProvince(prov);
    const coords = PNG_PROVINCES_CENTERS[prov];
    if (coords) {
      setLatitude(coords.lat.toString());
      setLongitude(coords.lng.toString());
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !district || !size || !owner) return;

    await addFarm({
      name,
      province,
      district,
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      size: parseFloat(size),
      owner,
      type
    });

    // Reset Form
    setName("");
    setDistrict("");
    setSize("");
    setShowAddForm(false);
  };

  // Coordinates Mapping to SVG representation
  // Standard bounds of PNG region bounding box: Lat -10 to -2, Lng 140 to 156
  const mapCoordinatesToSVG = (lat: number, lng: number) => {
    const latMin = -11.0;
    const latMax = -2.5;
    const lngMin = 140.0;
    const lngMax = 156.5;

    // Scale to a 450x240 map coordinate space
    const x = ((lng - lngMin) / (lngMax - lngMin)) * 450;
    const y = (1 - (lat - latMin) / (latMax - latMin)) * 240;

    return { x, y };
  };

  const filteredFarms = farms.filter(f => {
    const matchesSearch = f.name.toLowerCase().includes(search.toLowerCase()) || f.district.toLowerCase().includes(search.toLowerCase());
    const matchesType = filterType === "All" || f.type === filterType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6">
      {/* Tab Header bar */}
      <div className="flex justify-between items-center bg-white dark:bg-zinc-900 px-5 py-4 border border-gray-100 dark:border-zinc-800 rounded-xl shadow-xs transition-colors">
        <div>
          <h3 className="text-base font-bold text-gray-800 dark:text-gray-100">Farms Mapped ({farms.length})</h3>
          <p className="text-xs text-gray-500 dark:text-zinc-400 font-mono mt-0.5">Boundary configurations and physical mapping coordinates.</p>
        </div>
        {canEdit && (
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            id="register-farm-btn"
            className="bg-emerald-800 hover:bg-emerald-950 text-white font-medium text-xs px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
          >
            <Plus size={14} />
            <span>Map New Farm</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* Farm registration form / farm view list */}
        <div className="xl:col-span-2 space-y-4">
          
          {showAddForm && (
            <div className="bg-white dark:bg-zinc-900 border border-emerald-100 dark:border-zinc-800 rounded-xl p-5 shadow-sm transition-all animate-in slide-in-from-top-4">
              <div className="flex justify-between items-center border-b border-gray-100 dark:border-zinc-800 pb-3 mb-4">
                <span className="text-xs font-mono font-bold text-emerald-800 dark:text-emerald-400 uppercase tracking-widest">Enroll Farm Boundary Details</span>
                <button onClick={() => setShowAddForm(false)} className="text-gray-400/80 text-xs hover:underline cursor-pointer">Cancel</button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-gray-600 dark:text-zinc-400 font-mono font-medium">Farm Name</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Markham Grazing Station"
                      required
                      value={name}
                      onChange={e => setName(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-800 rounded-lg bg-gray-50/50 dark:bg-zinc-950 text-gray-800 dark:text-gray-200 outline-none focus:border-emerald-700" 
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-gray-600 dark:text-zinc-400 font-mono font-medium">Farm Classification</label>
                    <select
                      value={type}
                      onChange={e => setType(e.target.value as FarmType)}
                      className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-800 rounded-lg bg-gray-50/50 dark:bg-zinc-950 text-gray-800 dark:text-gray-200 outline-none"
                    >
                      <option value="Livestock">Cattle & Livestock</option>
                      <option value="Agriculture">Agriculture Block (Cocoa, Palm, Coffee)</option>
                      <option value="Mixed Farming">Mixed Farming Co-Op</option>
                      <option value="Fisheries">Fisheries Cage Station</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-gray-600 dark:text-zinc-400 font-mono font-medium">Province Location</label>
                    <select
                      value={province}
                      onChange={e => handleProvinceChange(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-800 rounded-lg bg-gray-50/50 dark:bg-zinc-950 text-gray-800 dark:text-gray-200 outline-none"
                    >
                      {Object.keys(PNG_PROVINCES_CENTERS).map(prov => (
                        <option key={prov} value={prov}>{prov}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-gray-600 dark:text-zinc-400 font-mono font-medium">District Area</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Huon Gulf district"
                      required
                      value={district}
                      onChange={e => setDistrict(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-800 rounded-lg bg-gray-50/50 dark:bg-zinc-950 text-gray-800 dark:text-gray-200 outline-none" 
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-gray-600 dark:text-zinc-400 font-mono font-medium">Size (Hectares)</label>
                    <input 
                      type="number" 
                      placeholder="e.g. 350.5"
                      required
                      value={size}
                      onChange={e => setSize(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-800 rounded-lg bg-gray-50/50 dark:bg-zinc-950 text-gray-800 dark:text-gray-200 outline-none" 
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-gray-600 dark:text-zinc-400 font-mono font-medium">Station Owner/Manager</label>
                    <input 
                      type="text" 
                      required
                      value={owner}
                      onChange={e => setOwner(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-800 rounded-lg bg-gray-50/50 dark:bg-zinc-950 text-gray-800 dark:text-gray-200 outline-none" 
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-gray-600 dark:text-zinc-400 font-mono font-medium">GPS Latitude Coords</label>
                    <input 
                      type="text" 
                      required
                      value={latitude}
                      onChange={e => setLatitude(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-800 rounded-lg bg-gray-50/50 dark:bg-zinc-950 text-gray-800 dark:text-gray-200 outline-none" 
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-gray-600 dark:text-zinc-400 font-mono font-medium">GPS Longitude Coords</label>
                    <input 
                      type="text" 
                      required
                      value={longitude}
                      onChange={e => setLongitude(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-800 rounded-lg bg-gray-50/50 dark:bg-zinc-950 text-gray-800 dark:text-gray-200 outline-none" 
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full bg-emerald-800 hover:bg-emerald-950 text-white font-semibold py-2.5 rounded-lg transition-all cursor-pointer shadow-xs font-sans"
                  >
                    Deploy Farm Mapped Boundary
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Search bar controls */}
          <div className="flex gap-3 bg-white dark:bg-zinc-900 p-3 rounded-lg border border-gray-100 dark:border-zinc-800 transition-colors">
            <div className="relative flex-1 text-xs">
              <Search className="absolute left-3 top-2.5 text-gray-400" size={15} />
              <input 
                type="text" 
                placeholder="Search farm site name or district..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full h-9 pl-9 pr-4 bg-gray-50/70 dark:bg-zinc-950 border border-gray-100 dark:border-zinc-800 rounded-lg outline-none text-gray-700 dark:text-zinc-200 text-xs"
              />
            </div>
            <select
              value={filterType}
              onChange={e => setFilterType(e.target.value)}
              className="px-3 h-9 bg-gray-50/70 dark:bg-zinc-950 border border-gray-100 dark:border-zinc-800 rounded-lg outline-none text-gray-700 dark:text-zinc-200 text-xs font-mono"
            >
              <option value="All">All Types</option>
              <option value="Livestock">Livestock Only</option>
              <option value="Agriculture">Crop Agronomy</option>
              <option value="Mixed Farming">Mixed Co-Ops</option>
              <option value="Fisheries">Fisheries</option>
            </select>
          </div>

          {/* Grid list of active farms */}
          {filteredFarms.length === 0 ? (
            <div className="bg-white dark:bg-zinc-900 py-16 border border-gray-100 dark:border-zinc-800 rounded-xl text-center text-xs text-gray-400 font-mono transition-colors">
              No farms found matching these filters. Use the Load Demo button or add a farm manually.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredFarms.map((farm) => {
                const isSelected = selectedFarm?.id === farm.id;
                return (
                  <div 
                    key={farm.id} 
                    className={`
                      border rounded-xl p-5 bg-white dark:bg-zinc-900 transition-all flex flex-col justify-between shadow-xs
                      ${isSelected 
                        ? "border-emerald-600 ring-1 ring-emerald-600 dark:border-emerald-500" 
                        : "border-gray-50 dark:border-zinc-800 hover:border-gray-100 dark:hover:border-zinc-700"
                      }
                    `}
                  >
                    <div>
                      <div className="flex justify-between items-start">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono leading-none tracking-wide text-white uppercase font-bold ${
                          farm.type === "Livestock" ? "bg-emerald-700" :
                          farm.type === "Agriculture" ? "bg-amber-600" :
                          farm.type === "Fisheries" ? "bg-blue-600" : "bg-teal-600"
                        }`}>
                          {farm.type}
                        </span>
                        
                        <button
                          onClick={() => {
                            setSelectedFarm(farm);
                            // Highlight pin on Map
                          }}
                          className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer font-sans"
                        >
                          <Eye size={12} />
                          <span>Focus Map</span>
                        </button>
                      </div>

                      <h4 className="text-sm font-bold text-gray-800 dark:text-zinc-100 mt-2.5">{farm.name}</h4>
                      
                      <div className="space-y-1.5 mt-3 text-xs text-gray-600 dark:text-zinc-400 font-mono">
                        <p className="flex items-center gap-1">
                          <MapPin size={12} className="text-gray-400 flex-shrink-0" />
                          <span>{farm.province} ({farm.district})</span>
                        </p>
                        <p className="flex items-center gap-1 text-[11px]">
                          <span className="text-gray-400">Owner:</span>
                          <span className="text-gray-800 dark:text-gray-300 font-sans">{farm.owner}</span>
                        </p>
                        <p className="flex items-center gap-1 text-[11px]">
                          <span className="text-gray-400">Scale:</span>
                          <span className="text-gray-800 dark:text-gray-300">{farm.size} Hectares</span>
                        </p>
                      </div>
                    </div>

                    <div className="border-t border-gray-50 dark:border-zinc-800 mt-4 pt-3 flex justify-between items-center text-[10px] font-mono text-gray-400">
                      <span>GPS: {farm.latitude.toFixed(4)}, {farm.longitude.toFixed(4)}</span>
                      <span>ID: {farm.id.slice(0, 7)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Map column visualizer */}
        <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 rounded-xl p-5 shadow-xs h-fit xl:sticky xl:top-20 transition-colors">
          <div className="flex justify-between items-center pb-4 border-b border-gray-50 dark:border-zinc-800 mb-4">
            <div>
              <h4 className="text-xs font-mono font-bold tracking-widest text-gray-400 uppercase">PNG Geospatial Plotter</h4>
              <p className="text-[10px] text-gray-500 font-mono mt-0.5">Real-time GPS coordinate coordinates locator.</p>
            </div>
            <Map size={16} className="text-emerald-700" />
          </div>

          <div className="bg-gray-50 dark:bg-zinc-950 border border-gray-100 dark:border-zinc-850 rounded-lg p-2 overflow-hidden flex flex-col items-center select-none relative">
            {/* SVG representation of mainland PNG and islands */}
            <svg viewBox="0 0 450 240" className="w-full h-auto bg-sky-200/40 dark:bg-zinc-950/25 rounded-md border border-sky-100 dark:border-zinc-900">
              {/* PNG Land polygons approximations */}
              {/* Mainland path */}
              <path d="M 10,135 Q 25,120 50,115 T 90,110 T 120,80 T 150,75 T 190,85 T 220,110 T 250,140 Q 230,165 210,180 T 130,185 T 80,180 Z" fill="#94c894" stroke="#68a068" strokeWidth="1" className="dark:fill-zinc-850 dark:stroke-zinc-700" />
              {/* Milne bay tail */}
              <path d="M 235,145 Q 260,160 280,180 T 300,195 Q 270,210 240,190 Z" fill="#94c894" stroke="#68a068" strokeWidth="1" className="dark:fill-zinc-850 dark:stroke-zinc-700" />
              {/* Manus */}
              <circle cx="160" cy="30" r="8" fill="#a4d4a4" stroke="#7cbd7c" className="dark:fill-zinc-800 dark:stroke-zinc-700" />
              {/* New Ireland */}
              <path d="M 240,30 Q 280,45 310,75" stroke="#7cbd7c" strokeWidth="6" fill="none" strokeLinecap="round" className="dark:stroke-zinc-700" />
              {/* New Britain */}
              <path d="M 240,90 Q 284,105 320,105 Q 310,120 280,115 Z" fill="#94c894" stroke="#68a068" strokeWidth="1" className="dark:fill-zinc-850 dark:stroke-zinc-700" />
              {/* Bougainville */}
              <ellipse cx="400" cy="110" rx="10" ry="18" fill="#94c894" stroke="#68a068" className="dark:fill-zinc-850 dark:stroke-zinc-700" />

              {/* Draw province indicators */}
              <text x="50" y="160" fontSize="7" fill="#4B5563" className="font-mono dark:fill-zinc-500 italic">Central (Pt Moresby)</text>
              <text x="145" y="115" fontSize="7" fill="#4B5563" className="font-mono dark:fill-zinc-500 italic">Morobe (Lae)</text>
              <text x="100" y="90" fontSize="7" fill="#4B5563" className="font-mono dark:fill-zinc-500 italic">Highlands</text>
              <text x="315" y="95" fontSize="7" fill="#4B5563" className="font-mono dark:fill-zinc-500 italic">East New Britain</text>

              {/* Render active farm markers on map */}
              {farms.map((f) => {
                const { x, y } = mapCoordinatesToSVG(f.latitude, f.longitude);
                const isFocused = selectedFarm?.id === f.id;
                return (
                  <g key={f.id} className="cursor-pointer" onClick={() => setSelectedFarm(f)}>
                    {isFocused && (
                      <circle cx={x} cy={y} r="10" fill="#f59e0b" opacity="0.3" className="animate-ping" />
                    )}
                    <circle 
                      cx={x} 
                      cy={y} 
                      r={isFocused ? "5.5" : "4.5"} 
                      fill={isFocused ? "#d97706" : "#047857"} 
                      stroke="#FFFFFF" 
                      strokeWidth="1" 
                    />
                  </g>
                );
              })}
            </svg>

            {/* Selected pins display card inside Map window */}
            <div className="w-full mt-3 p-3 bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-850 rounded-lg text-xs leading-relaxed transition-colors">
              {selectedFarm ? (
                <div className="space-y-1">
                  <div className="flex justify-between font-bold text-gray-800 dark:text-zinc-200">
                    <span>{selectedFarm.name}</span>
                    <span className="text-[10px] bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-400 font-mono px-1.5 py-0.5 rounded leading-none">
                      {selectedFarm.type}
                    </span>
                  </div>
                  <p className="text-gray-500 dark:text-zinc-400 font-mono text-[11px] pt-1">
                    Province: {selectedFarm.province} | GPS: {selectedFarm.latitude.toFixed(3)}°, {selectedFarm.longitude.toFixed(3)}°
                  </p>
                  <p className="text-gray-500 dark:text-zinc-400 text-[11px]">
                    This agricultural station is currently tracking and persisting records under strict role audits.
                  </p>
                </div>
              ) : (
                <div className="text-center text-gray-400 font-mono py-1 text-[11px]">
                  Click "Focus Map" or a map coordinate pin to reveal physical station metadata.
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
