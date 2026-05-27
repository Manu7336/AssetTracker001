import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { Livestock, LivestockCategory, LivestockHealthStatus, VaccinationRecord, MedicalTreatment, BreedingRecord } from "../types";
import { Search, Plus, Eye, Wrench, ShieldCheck, Heart, User, QrCode, FileText, Pill, PlusSquare, Camera } from "lucide-react";
import QRCode from "qrcode";
import { QRScannerModal } from "./QRScannerModal";

export const LivestockManagement: React.FC = () => {
  const { livestock, farms, addLivestock, updateLivestock, profile } = useApp();
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedAnimal, setSelectedAnimal] = useState<Livestock | null>(null);
  const [showQRTag, setShowQRTag] = useState<Livestock | null>(null);
  const [qrBase64, setQrBase64] = useState("");
  const [showScanner, setShowScanner] = useState(false);

  // Filters
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [healthFilter, setHealthFilter] = useState("All");

  // Animal Form states
  const [breed, setBreed] = useState("");
  const [category, setCategory] = useState<LivestockCategory>("Cattle");
  const [sex, setSex] = useState<"Male" | "Female">("Female");
  const [birthDate, setBirthDate] = useState("");
  const [weight, setWeight] = useState("");
  const [farmId, setFarmId] = useState("");
  const [paddock, setPaddock] = useState("");
  const [rfidTag, setRfidTag] = useState("");
  const [qrTag, setQrTag] = useState("");
  const [healthStatus, setHealthStatus] = useState<LivestockHealthStatus>("Healthy");
  const [purchasePrice, setPurchasePrice] = useState("");
  const [salePrice, setSalePrice] = useState("");

  // Sub-record sub-states
  const [newVaccine, setNewVaccine] = useState("");
  const [newTreatmentDesc, setNewTreatmentDesc] = useState("");
  const [newTreatmentMed, setNewTreatmentMed] = useState("");
  const [newTreatmentCost, setNewTreatmentCost] = useState("");
  
  const canEdit = profile?.role === "Admin" || profile?.role === "Manager";

  useEffect(() => {
    if (showQRTag) {
      QRCode.toDataURL(`agritrack://livestock/${showQRTag.id}`)
        .then(url => setQrBase64(url))
        .catch(err => console.error("Error drawing QR tag barcode", err));
    } else {
      setQrBase64("");
    }
  }, [showQRTag]);

  const handleSubmitAnimal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!breed || !farmId || !weight) return;

    // Generate automatic QR tag label if not set
    const finalQrTag = qrTag || `QR-ATH-${Math.floor(100 + Math.random() * 900)}`;

    await addLivestock({
      breed,
      category,
      sex,
      birthDate,
      weight: parseFloat(weight),
      farmId,
      paddock,
      rfidTag,
      qrTag: finalQrTag,
      healthStatus,
      purchasePrice: parseFloat(purchasePrice) || 0,
      salePrice: parseFloat(salePrice) || undefined,
      vaccinationRecords: [],
      medicalTreatments: [],
      breedingHistory: []
    });

    // Reset
    setBreed("");
    setWeight("");
    setRfidTag("");
    setQrTag("");
    setPaddock("");
    setPurchasePrice("");
    setSalePrice("");
    setShowAddForm(false);
  };

  // VETERINARY LOG SUBMISSIONS (APPEND TO FIRESTORE ARRAYS)
  const handleAddVaccination = async () => {
    if (!selectedAnimal || !newVaccine) return;
    const record: VaccinationRecord = {
      date: new Date().toISOString().split("T")[0],
      vaccineName: newVaccine,
      staffId: profile?.id || "admin_1"
    };
    
    const updatedRecords = [...(selectedAnimal.vaccinationRecords || []), record];
    await updateLivestock(selectedAnimal.id, { vaccinationRecords: updatedRecords });
    
    // Read up updated local object to preserve expandable view context
    setSelectedAnimal(prev => prev ? { ...prev, vaccinationRecords: updatedRecords } : null);
    setNewVaccine("");
  };

  const handleAddTreatment = async () => {
    if (!selectedAnimal || !newTreatmentDesc || !newTreatmentMed) return;
    const record: MedicalTreatment = {
      date: new Date().toISOString().split("T")[0],
      description: newTreatmentDesc,
      medication: newTreatmentMed,
      cost: parseFloat(newTreatmentCost) || 0
    };

    const updatedTreatments = [...(selectedAnimal.medicalTreatments || []), record];
    await updateLivestock(selectedAnimal.id, { medicalTreatments: updatedTreatments });

    setSelectedAnimal(prev => prev ? { ...prev, medicalTreatments: updatedTreatments } : null);
    setNewTreatmentDesc("");
    setNewTreatmentMed("");
    setNewTreatmentCost("");
  };

  const filteredAnimals = livestock.filter(l => {
    const matchesSearch = l.breed.toLowerCase().includes(search.toLowerCase()) || 
                          l.qrTag.toLowerCase().includes(search.toLowerCase()) ||
                          (l.rfidTag && l.rfidTag.toLowerCase().includes(search.toLowerCase()));
    
    const matchesCat = catFilter === "All" || l.category === catFilter;
    const matchesHealth = healthFilter === "All" || l.healthStatus === healthFilter;
    
    return matchesSearch && matchesCat && matchesHealth;
  });

  return (
    <div className="space-y-6">
      
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-white dark:bg-zinc-900 px-5 py-4 border border-gray-100 dark:border-zinc-800 rounded-xl shadow-xs gap-4 transition-colors">
        <div>
          <h3 className="text-base font-bold text-gray-800 dark:text-gray-100 font-sans">Livestock Registry ({livestock.length})</h3>
          <p className="text-xs text-gray-500 dark:text-zinc-400 font-mono mt-0.5">National ear-tag audits, pedigree profiles, paddock lines, and veterinary history.</p>
        </div>
        <div className="flex gap-2 w-full sm:w-auto">
          <button
            onClick={() => setShowScanner(true)}
            id="open-livestock-scanner-btn"
            className="flex-1 sm:flex-none justify-center bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-100 dark:bg-zinc-805 dark:highlight-white dark:hover:bg-zinc-805 dark:hover:bg-zinc-800 dark:text-emerald-400 dark:border-zinc-800 font-medium text-xs px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Camera size={14} />
            <span>Field Camera Scan</span>
          </button>
          {canEdit && (
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              id="register-livestock-btn"
              className="flex-1 sm:flex-none justify-center bg-emerald-800 hover:bg-emerald-950 text-white font-medium text-xs px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
            >
              <Plus size={14} />
              <span>Tag Animal Herd</span>
            </button>
          )}
        </div>
      </div>

      {/* Animal Grid and Expandable profile View */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* Livestock list/form column */}
        <div className="xl:col-span-2 space-y-4">
          
          {showAddForm && (
            <div className="bg-white dark:bg-zinc-900 border border-emerald-100 dark:border-zinc-800 rounded-xl p-5 shadow-sm transition-all animate-in slide-in-from-top-4">
              <div className="flex justify-between items-center border-b border-gray-100 dark:border-zinc-800 pb-3 mb-4">
                <span className="text-xs font-mono font-bold text-emerald-800 dark:text-emerald-400 uppercase tracking-widest">Enroll Livestock Specimen Ear Tag</span>
                <button onClick={() => setShowAddForm(false)} className="text-gray-400 text-xs hover:underline cursor-pointer">Cancel</button>
              </div>

              <form onSubmit={handleSubmitAnimal} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-gray-600 dark:text-zinc-400 font-mono font-medium">Animal Class Category</label>
                    <select
                      value={category}
                      onChange={e => setCategory(e.target.value as LivestockCategory)}
                      className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-800 rounded-lg bg-gray-50/50 dark:bg-zinc-950 text-gray-800 dark:text-gray-200 outline-none"
                    >
                      <option value="Cattle">Cattle Breeder / Beef</option>
                      <option value="Pigs">Pigs / Swine Herd</option>
                      <option value="Goats">Goats herd</option>
                      <option value="Sheep">Sheep flock</option>
                      <option value="Poultry">Poultry fowl batch</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-gray-600 dark:text-zinc-400 font-mono font-medium">Breed / Genetics</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Brahman Cross, Berkshire Swine"
                      required
                      value={breed}
                      onChange={e => setBreed(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-800 rounded-lg bg-gray-50/50 dark:bg-zinc-950 text-gray-800 dark:text-gray-200 outline-none" 
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-gray-600 dark:text-zinc-400 font-mono font-medium">Specimen Sex</label>
                    <select
                      value={sex}
                      onChange={e => setSex(e.target.value as "Male" | "Female")}
                      className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-800 rounded-lg bg-gray-50/50 dark:bg-zinc-950 text-gray-800 dark:text-gray-200 outline-none"
                    >
                      <option value="Female">Female (Heifer, Sow, Hen)</option>
                      <option value="Male">Male (Bull, Boar, Rooster)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-gray-600 dark:text-zinc-400 font-mono font-medium">Date of Birth</label>
                    <input 
                      type="date" 
                      value={birthDate}
                      onChange={e => setBirthDate(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-800 rounded-lg bg-gray-50/50 dark:bg-zinc-950 text-gray-800 dark:text-gray-200 outline-none" 
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-gray-600 dark:text-zinc-400 font-mono font-medium">Current Weight (kg)</label>
                    <input 
                      type="number" 
                      placeholder="e.g. 420.5"
                      required
                      value={weight}
                      onChange={e => setWeight(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-800 rounded-lg bg-gray-50/50 dark:bg-zinc-950 text-gray-800 dark:text-gray-200 outline-none" 
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-gray-600 dark:text-zinc-400 font-mono font-medium">Station Farm Location</label>
                    <select
                      required
                      value={farmId}
                      onChange={e => setFarmId(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-800 rounded-lg bg-gray-50/50 dark:bg-zinc-950 text-gray-800 dark:text-gray-200 outline-none"
                    >
                      <option value="">-- Address Farm Site --</option>
                      {farms.map(f => (
                        <option key={f.id} value={f.id}>{f.name} ({f.province})</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-gray-600 dark:text-zinc-400 font-mono font-medium">Paddock / Pen Area</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Grasslands pasture D"
                      value={paddock}
                      onChange={e => setPaddock(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-800 rounded-lg bg-gray-50/50 dark:bg-zinc-950 text-gray-800 dark:text-gray-200 outline-none" 
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-gray-600 dark:text-zinc-400 font-mono font-medium">RFID Microchip Tag # (Optional)</label>
                    <input 
                      type="text" 
                      placeholder="e.g. RF-ID-94881"
                      value={rfidTag}
                      onChange={e => setRfidTag(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-800 rounded-lg bg-gray-50/50 dark:bg-zinc-950 text-gray-800 dark:text-gray-200 outline-none font-mono" 
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-gray-600 dark:text-zinc-400 font-mono font-medium">Custom QR Tag code label (Optional)</label>
                    <input 
                      type="text" 
                      placeholder="Auto-generated if blank"
                      value={qrTag}
                      onChange={e => setQrTag(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-800 rounded-lg bg-gray-50/50 dark:bg-zinc-950 text-gray-800 dark:text-gray-200 outline-none font-mono" 
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-gray-600 dark:text-zinc-400 font-mono font-medium">Veterinary Health Status</label>
                    <select
                      value={healthStatus}
                      onChange={e => setHealthStatus(e.target.value as LivestockHealthStatus)}
                      className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-800 rounded-lg bg-gray-50/50 dark:bg-zinc-950 text-gray-800 dark:text-gray-200 outline-none"
                    >
                      <option value="Healthy">Healthy (Unrestricted)</option>
                      <option value="Sick">Sick (Veterinary watch)</option>
                      <option value="Under Treatment">Under active Drug dosage</option>
                      <option value="Quarantined">Quarantined / Isolated</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-gray-600 dark:text-zinc-400 font-mono font-medium">Purchase cost Price (PGK Kina)</label>
                    <input 
                      type="number" 
                      placeholder="e.g. 1200"
                      value={purchasePrice}
                      onChange={e => setPurchasePrice(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-800 rounded-lg bg-gray-50/50 dark:bg-zinc-950 text-gray-800 dark:text-gray-200 outline-none" 
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-gray-600 dark:text-zinc-400 font-mono font-medium">Sold Price value if commercial</label>
                    <input 
                      type="number" 
                      placeholder="Leave empty if active herd"
                      value={salePrice}
                      onChange={e => setSalePrice(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-200 dark:border-zinc-800 rounded-lg bg-gray-50/50 dark:bg-zinc-950 text-gray-800 dark:text-gray-200 outline-none" 
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full bg-emerald-800 hover:bg-emerald-950 text-white font-semibold py-2.5 rounded-lg transition-all cursor-pointer shadow-xs font-sans"
                  >
                    Deploy Livestock Tag & Record
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Filters shelf */}
          <div className="flex flex-col sm:flex-row gap-3 bg-white dark:bg-zinc-900 p-3.5 rounded-xl border border-gray-100 dark:border-zinc-800 transition-colors">
            <div className="relative flex-1 text-xs">
              <Search className="absolute left-3 top-2.5 text-gray-400" size={15} />
              <input 
                type="text" 
                placeholder="Search breed, RFID tag, or ear tag number..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full h-9 pl-9 pr-4 bg-gray-50/70 dark:bg-zinc-950 border border-gray-100 dark:border-zinc-800 rounded-lg outline-none text-gray-755 dark:text-zinc-200 text-xs"
              />
            </div>
            
            <div className="flex gap-2">
              <select
                value={catFilter}
                onChange={e => setCatFilter(e.target.value)}
                className="px-3 h-9 bg-gray-50/70 dark:bg-zinc-950 border border-gray-100 dark:border-zinc-800 rounded-lg outline-none text-gray-700 dark:text-zinc-200 text-xs font-mono"
              >
                <option value="All">All Livestock</option>
                <option value="Cattle">Cattle</option>
                <option value="Pigs">Pigs</option>
                <option value="Goats">Goats</option>
                <option value="Sheep">Sheep</option>
                <option value="Poultry">Poultry</option>
              </select>

              <select
                value={healthFilter}
                onChange={e => setHealthFilter(e.target.value)}
                className="px-3 h-9 bg-gray-50/70 dark:bg-zinc-950 border border-gray-100 dark:border-zinc-800 rounded-lg outline-none text-gray-700 dark:text-zinc-200 text-xs font-mono"
              >
                <option value="All">All Health states</option>
                <option value="Healthy">Healthy</option>
                <option value="Sick">Sick watch</option>
                <option value="Under Treatment">Active Medicals</option>
                <option value="Quarantined">Quarantine</option>
              </select>
            </div>
          </div>

          {/* List layout */}
          {filteredAnimals.length === 0 ? (
            <div className="bg-white dark:bg-zinc-900 py-16 border border-gray-100 dark:border-zinc-800 rounded-xl text-center text-xs text-gray-400 font-mono transition-colors">
              No registered livestock specimens found matching these filters.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredAnimals.map((animal) => {
                const farmName = farms.find(f => f.id === animal.farmId)?.name || "Unassigned Station";
                const isSelected = selectedAnimal?.id === animal.id;
                return (
                  <div 
                    key={animal.id}
                    className={`
                      border rounded-xl p-5 bg-white dark:bg-zinc-900 shadow-xs flex flex-col justify-between transition-all
                      ${isSelected 
                        ? "border-emerald-600 ring-1 ring-emerald-600 dark:border-emerald-500" 
                        : "border-gray-50 dark:border-zinc-850 hover:border-gray-150 dark:hover:border-zinc-800"
                      }
                    `}
                  >
                    <div>
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400 font-mono px-2 py-0.5 rounded-full font-bold">
                          {animal.category}
                        </span>
                        
                        <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-mono font-bold ${
                          animal.healthStatus === "Healthy" ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400" :
                          animal.healthStatus === "Sick" ? "bg-red-50 text-red-800 dark:bg-red-950 dark:text-red-400 animate-pulse" :
                          "bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-400"
                        }`}>
                          {animal.healthStatus}
                        </span>
                      </div>

                      <div className="mt-3.5">
                        <h4 className="text-sm font-bold text-gray-800 dark:text-zinc-200 leading-tight">{animal.breed}</h4>
                        <p className="text-[10px] text-gray-400 font-mono mt-0.5">Ear Tag: #{animal.qrTag || animal.id.slice(0, 6)}</p>
                      </div>

                      <div className="mt-3.5 space-y-1.5 text-xs text-gray-600 dark:text-zinc-400 font-mono leading-relaxed">
                        <p className="flex justify-between">
                          <span className="text-gray-400">Station Farm:</span>
                          <span className="font-semibold text-gray-750 dark:text-zinc-300 font-sans truncate max-w-[120px]">{farmName}</span>
                        </p>
                        <p className="flex justify-between">
                          <span className="text-gray-400">Paddock Line:</span>
                          <span className="font-semibold text-gray-750 dark:text-zinc-300">{animal.paddock || "Grasslands"}</span>
                        </p>
                        <p className="flex justify-between">
                          <span className="text-gray-400">Weight Metric:</span>
                          <span className="font-semibold text-gray-750 dark:text-zinc-300">{animal.weight} kg</span>
                        </p>
                        <p className="flex justify-between">
                          <span className="text-gray-400">RFID chips:</span>
                          <span className="font-semibold text-gray-750 dark:text-zinc-300 select-all">{animal.rfidTag || "No RFID micro"}</span>
                        </p>
                      </div>
                    </div>

                    <div className="border-t border-gray-50 dark:border-zinc-800 mt-4 pt-3 flex justify-between items-center text-[10px] font-mono text-gray-400">
                      <div className="flex gap-2">
                        <button
                          onClick={() => setShowQRTag(animal)}
                          id={`live-qr-btn-${animal.id}`}
                          className="p-1 hover:text-emerald-700 rounded hover:bg-gray-100 dark:hover:bg-zinc-850 cursor-pointer"
                          title="Generate printable livestock tags"
                        >
                          <QrCode size={15} />
                        </button>
                        <button
                          onClick={() => setSelectedAnimal(animal)}
                          id={`live-open-btn-${animal.id}`}
                          className="p-1 hover:text-emerald-700 rounded hover:bg-gray-100 dark:hover:bg-zinc-850 cursor-pointer flex items-center gap-0.5 text-[10px] font-sans"
                          title="Open Veterinary bio-file dockets"
                        >
                          <PlusSquare size={15} />
                          <span>Vet File</span>
                        </button>
                      </div>
                      <span>Sex: {animal.sex}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Vet logs expandable detail sidebar */}
        <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 rounded-xl p-5 h-fit xl:sticky xl:top-20 transition-colors">
          <div className="flex justify-between items-center pb-4 border-b border-gray-50 dark:border-zinc-800 mb-4">
            <div>
              <h4 className="text-xs font-mono font-bold tracking-widest text-gray-400 uppercase">Veterinary Bio-Files</h4>
              <p className="text-[10px] text-gray-500 font-mono mt-0.5">Dose logs, vaccination files, and weights history.</p>
            </div>
            <Heart size={16} className="text-red-500 animate-pulse" />
          </div>

          {selectedAnimal ? (
            <div className="space-y-5 text-xs">
              <div className="bg-gray-50 dark:bg-zinc-950 p-3 rounded-lg border border-gray-100 dark:border-zinc-850 space-y-1">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-gray-800 dark:text-zinc-200">{selectedAnimal.breed}</span>
                  <span className="text-[9px] font-mono bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-400 px-1.5 py-0.5 rounded leading-none">
                    #{selectedAnimal.qrTag || selectedAnimal.id.slice(0, 5)}
                  </span>
                </div>
                <p className="text-[10px] text-gray-400 font-mono pt-1">
                  Paddock: {selectedAnimal.paddock || "pasture line"} | Weight: {selectedAnimal.weight} kg
                </p>
              </div>

              {/* Vaccination history array */}
              <div className="space-y-2">
                <span className="text-[10px] font-mono font-bold tracking-wider text-gray-400 uppercase block">Vaccinations Log</span>
                
                {(!selectedAnimal.vaccinationRecords || selectedAnimal.vaccinationRecords.length === 0) ? (
                  <p className="text-gray-400/80 font-mono text-[10px] italic py-1">No vaccination logs filed yet.</p>
                ) : (
                  <div className="bg-gray-50/50 dark:bg-zinc-950 border border-gray-50 dark:border-zinc-850 p-2.5 rounded-lg space-y-2 max-h-32 overflow-y-auto">
                    {selectedAnimal.vaccinationRecords.map((v, index) => (
                      <div key={index} className="flex justify-between leading-normal border-b border-gray-50 dark:border-zinc-900 pb-1.5 last:border-0 last:pb-0">
                        <div>
                          <p className="font-semibold text-gray-700 dark:text-zinc-300">{v.vaccineName}</p>
                          <span className="text-[9px] text-gray-400 font-mono">Date: {v.date}</span>
                        </div>
                        <span className="text-[9px] text-emerald-600 bg-emerald-50 dark:bg-emerald-950 px-1.5 py-0.5 rounded font-mono self-start uppercase font-bold">Vaccinated</span>
                      </div>
                    ))}
                  </div>
                )}

                {canEdit && (
                  <div className="flex h-8 gap-1.5 mt-2">
                    <input 
                      type="text" 
                      placeholder="e.g. Anthrax dose"
                      value={newVaccine}
                      onChange={e => setNewVaccine(e.target.value)}
                      className="flex-1 px-2 py-1 border border-gray-200 dark:border-zinc-800 rounded bg-gray-50/50 dark:bg-zinc-950 text-gray-700 dark:text-zinc-200 text-xs h-full"
                    />
                    <button 
                      onClick={handleAddVaccination}
                      id="log-vaccine-btn"
                      className="bg-emerald-800 hover:bg-emerald-950 text-white font-bold px-3 py-1 rounded h-full cursor-pointer text-xs"
                    >
                      Doc
                    </button>
                  </div>
                )}
              </div>

              {/* Medical treatments history array */}
              <div className="space-y-2">
                <span className="text-[10px] font-mono font-bold tracking-wider text-gray-400 uppercase block">Medical Treatments</span>
                
                {(!selectedAnimal.medicalTreatments || selectedAnimal.medicalTreatments.length === 0) ? (
                  <p className="text-gray-400/80 font-mono text-[10px] italic py-1">No medical treatments filed yet.</p>
                ) : (
                  <div className="bg-gray-50/50 dark:bg-zinc-950 border border-gray-50 dark:border-zinc-850 p-2.5 rounded-lg space-y-2 max-h-32 overflow-y-auto">
                    {selectedAnimal.medicalTreatments.map((t, index) => (
                      <div key={index} className="leading-normal border-b border-gray-50 dark:border-zinc-900 pb-1.5 last:border-0 last:pb-0">
                        <div className="flex justify-between font-semibold text-gray-700 dark:text-zinc-300">
                          <span>{t.medication}</span>
                          <span className="text-yellow-600 font-mono text-[11px]">K {t.cost}</span>
                        </div>
                        <p className="text-gray-500 dark:text-zinc-400 text-[10px] mt-0.5">{t.description}</p>
                        <span className="text-[9px] text-gray-400 font-mono">Date: {t.date}</span>
                      </div>
                    ))}
                  </div>
                )}

                {canEdit && (
                  <div className="space-y-1.5 pt-1.5 border-t border-gray-50 dark:border-zinc-800">
                    <input 
                      type="text" 
                      placeholder="Med name (e.g. Oxytetracycline)"
                      value={newTreatmentMed}
                      onChange={e => setNewTreatmentMed(e.target.value)}
                      className="w-full px-2 py-1 border border-gray-200 dark:border-zinc-800 rounded bg-gray-50/50 dark:bg-zinc-950 text-gray-700 dark:text-zinc-200 text-xs"
                    />
                    <div className="flex gap-1.5">
                      <input 
                        type="text" 
                        placeholder="Condition / Notes"
                        value={newTreatmentDesc}
                        onChange={e => setNewTreatmentDesc(e.target.value)}
                        className="flex-1 px-2 py-1 border border-gray-200 dark:border-zinc-800 rounded bg-gray-50/50 dark:bg-zinc-950 text-gray-700 dark:text-zinc-200 text-xs"
                      />
                      <input 
                        type="number" 
                        placeholder="Cost (K)"
                        value={newTreatmentCost}
                        onChange={e => setNewTreatmentCost(e.target.value)}
                        className="w-16 px-2 py-1 border border-gray-200 dark:border-zinc-800 rounded bg-gray-50/50 dark:bg-zinc-950 text-gray-700 dark:text-zinc-200 text-xs font-mono"
                      />
                    </div>
                    <button 
                      onClick={handleAddTreatment}
                      id="log-treatment-btn"
                      className="w-full bg-emerald-800 hover:bg-emerald-950 text-white font-semibold py-1.5 rounded cursor-pointer mt-1 text-xs"
                    >
                      Record veterinary Dose / Drenching
                    </button>
                  </div>
                )}
              </div>

            </div>
          ) : (
            <div className="text-center text-gray-400 font-mono py-6 text-[11px]">
              Click "Vet File" on any ear tag thumbnail to manage vaccination registers and medicine logs.
            </div>
          )}
        </div>

      </div>

      {/* QR Code Ear Tag Dialog */}
      {showQRTag && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50 animate-in fade-in">
          <div className="bg-white dark:bg-zinc-900 w-full max-w-sm rounded-xl overflow-hidden shadow-2xl p-6 border border-emerald-950 space-y-5 text-center">
            
            <div className="flex justify-between items-center pb-2 border-b border-gray-100 dark:border-zinc-800">
              <span className="text-xs font-mono font-bold text-emerald-800 dark:text-emerald-400 uppercase tracking-widest">Printable Livestock Tag</span>
              <button onClick={() => setShowQRTag(null)} className="text-gray-400 text-xs hover:underline cursor-pointer">Close</button>
            </div>

            {/* Sticker sheet */}
            <div className="bg-white text-zinc-900 border-2 border-dashed border-zinc-300 p-4 rounded-xl shadow-xs flex flex-col items-center select-none" id="printable-animal-sticker">
              <div className="font-mono text-[9px] font-bold text-amber-700 tracking-widest uppercase">LIVESTOCK EAR-TAG SYSTEM</div>
              <div className="mt-1 font-sans font-bold text-sm text-zinc-800 leading-tight">#{showQRTag.qrTag || showQRTag.id}</div>
              <div className="text-[10px] text-zinc-400 font-mono mt-0.5">{showQRTag.category} ({showQRTag.breed})</div>
              
              {qrBase64 ? (
                <img src={qrBase64} alt="QR Barcode" className="w-40 h-40 mt-3 border border-zinc-100 p-2 rounded-lg pointer-events-none" />
              ) : (
                <div className="w-40 h-40 bg-zinc-100 animate-pulse mt-3 rounded-lg flex items-center justify-center text-[10px] font-mono text-zinc-400">Loading Barcode...</div>
              )}

              <div className="w-full text-[9px] font-mono border-t border-zinc-100 mt-3 pt-2 text-zinc-400 flex justify-between">
                <span>RFID Tag: {showQRTag.rfidTag || "N/A"}</span>
                <span>AGRITRACK PNG</span>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-2 text-xs">
              <button 
                onClick={() => window.print()}
                className="flex-1 bg-emerald-800 hover:bg-emerald-950 text-white font-semibold py-2 rounded-lg cursor-pointer transition-all"
              >
                Print Ear Tag Label
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Web Scanner modal overlay if active */}
      {showScanner && (
        <QRScannerModal onClose={() => setShowScanner(false)} />
      )}

    </div>
  );
};
