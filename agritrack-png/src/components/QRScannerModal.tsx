import React, { useEffect, useState } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";
import { X, Camera, CheckCircle, ShieldAlert, Award, Calendar } from "lucide-react";
import { useApp } from "../context/AppContext";
import { Asset, Livestock } from "../types";

interface QRScannerModalProps {
  onClose: () => void;
  onScanResult?: (data: string) => void;
}

export const QRScannerModal: React.FC<QRScannerModalProps> = ({ onClose, onScanResult }) => {
  const { assets, livestock, farms } = useApp();
  const [scanResult, setScanResult] = useState<string | null>(null);
  
  const [foundAsset, setFoundAsset] = useState<Asset | null>(null);
  const [foundLivestock, setFoundLivestock] = useState<Livestock | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);

  useEffect(() => {
    // Generate camera scanner
    const scanner = new Html5QrcodeScanner(
      "qr-reader-window",
      { 
        fps: 10, 
        qrbox: { width: 250, height: 250 },
        rememberLastUsedCamera: true
      },
      /* verbose= */ false
    );

    const onScanSuccess = (decodedText: string) => {
      setScanResult(decodedText);
      scanner.clear(); // Halt scanning
      
      // Attempt to identify profile
      // Format scanned text: e.g., "agritrack://asset/asset_1" or "asset_1"
      let cleanId = decodedText.replace("agritrack://", "");
      let parsedType: "asset" | "livestock" | null = null;
      let targetId = "";

      if (cleanId.startsWith("asset/")) {
        parsedType = "asset";
        targetId = cleanId.replace("asset/", "");
      } else if (cleanId.startsWith("livestock/")) {
        parsedType = "livestock";
        targetId = cleanId.replace("livestock/", "");
      } else {
        // Fallback checks
        targetId = cleanId;
      }

      const assetMatch = assets.find(a => a.id === targetId || a.id === cleanId || a.serialNumber === cleanId);
      const liveMatch = livestock.find(l => l.id === targetId || l.id === cleanId || l.qrTag === cleanId || l.rfidTag === cleanId);

      if (assetMatch) {
        setFoundAsset(assetMatch);
      } else if (liveMatch) {
        setFoundLivestock(liveMatch);
      } else {
        setScanError(`Scanned reference "${decodedText}" was not located in our local database cache. Try registering it first.`);
      }

      if (onScanResult) {
        onScanResult(decodedText);
      }
    };

    const onScanFailure = (error: any) => {
      // Intentionally silent or verbose, avoid log choking
    };

    scanner.render(onScanSuccess, onScanFailure);

    return () => {
      scanner.clear().catch(err => console.warn("Scanner shutdown safely."));
    };
  }, [assets, livestock]);

  return (
    <div className="fixed inset-0 bg-black/85 flex items-center justify-center p-4 z-50 animate-in fade-in">
      <div className="bg-elegant-card w-full max-w-md rounded-xl overflow-hidden shadow-2xl flex flex-col justify-between border border-emerald-900/30">
        <div className="bg-emerald-950/80 px-5 py-3.5 flex justify-between items-center text-white border-b border-emerald-900/20">
          <span className="text-xs font-mono tracking-wider flex items-center gap-2">
            <Camera size={14} className="animate-pulse text-amber-400" />
            <span>AGRITRACK QR BARCODE SCANNER</span>
          </span>
          <button 
            onClick={onClose}
            className="p-1 rounded hover:bg-emerald-900/40 text-emerald-200 transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-5 flex-1 max-h-[480px] overflow-y-auto">
          {!scanResult ? (
            <div className="space-y-4">
              <div className="text-center text-xs text-zinc-400 font-mono">
                Point your smartphone camera towards an AgriTrack QR tag to retrieve instant animal bio-logs or asset records.
              </div>
              <div id="qr-reader-window" className="overflow-hidden rounded-lg border border-dashed border-emerald-900/40" />
            </div>
          ) : (
            <div className="space-y-4 font-sans text-xs">
              <div className="flex items-center gap-1.5 p-2.5 bg-emerald-500/10 text-emerald-400 font-mono rounded border border-emerald-500/20">
                <CheckCircle size={15} />
                <span>Tag Scanned successfully: {scanResult.slice(0, 32)}</span>
              </div>

              {foundAsset && (
                <div className="space-y-3 bg-elegant-panel border border-emerald-900/15 rounded-lg p-4">
                  <span className="text-[10px] font-mono bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full uppercase leading-none font-bold">
                    Asset Record Attached
                  </span>
                  <div>
                    <h4 className="text-sm font-bold text-white">{foundAsset.name}</h4>
                    <p className="text-[10px] text-zinc-500 font-mono mt-0.5">Asset ID: {foundAsset.id}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-emerald-900/15 text-[11px] leading-relaxed">
                    <div>
                      <span className="text-zinc-500">Status Value:</span>
                      <p className="font-semibold text-slate-200">{foundAsset.status}</p>
                    </div>
                    <div>
                      <span className="text-zinc-500">Condition:</span>
                      <p className="font-semibold text-slate-200">{foundAsset.condition}</p>
                    </div>
                    <div>
                      <span className="text-zinc-500">Current Value:</span>
                      <p className="font-semibold text-yellow-500 font-mono">K {foundAsset.currentValue.toLocaleString()}</p>
                    </div>
                    <div>
                      <span className="text-zinc-500">Reg farm point:</span>
                      <p className="truncate font-semibold text-slate-200">
                        {farms.find(f => f.id === foundAsset.assignedFarmId)?.name || foundAsset.assignedFarmId}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {foundLivestock && (
                <div className="space-y-3 bg-elegant-panel border border-emerald-900/15 rounded-lg p-4">
                  <span className="text-[10px] font-mono bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded-full uppercase leading-none font-bold">
                    Livestock Profile Retrieved
                  </span>
                  <div>
                    <h4 className="text-sm font-bold text-white">{foundLivestock.breed} ({foundLivestock.category})</h4>
                    <p className="text-[10px] text-zinc-500 font-mono mt-0.5">Cattle/Swine QR ID: {foundLivestock.id}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-emerald-900/15 text-[11px] leading-relaxed">
                    <div>
                      <span className="text-zinc-500">RFID Tag #:</span>
                      <p className="font-semibold text-slate-200">{foundLivestock.rfidTag || "None"}</p>
                    </div>
                    <div>
                      <span className="text-zinc-500">Health State:</span>
                      <p className="font-semibold text-slate-200">{foundLivestock.healthStatus}</p>
                    </div>
                    <div>
                      <span className="text-zinc-500">Weight:</span>
                      <p className="font-semibold text-slate-200">{foundLivestock.weight} kg</p>
                    </div>
                    <div>
                      <span className="text-zinc-500">Location Paddock:</span>
                      <p className="font-semibold text-slate-200">{foundLivestock.paddock}</p>
                    </div>
                  </div>
                </div>
              )}

              {scanError && (
                <div className="flex gap-2.5 items-start p-3 bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-400 rounded border border-red-100 dark:border-red-900 leading-relaxed font-mono">
                  <ShieldAlert size={16} className="mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-bold">Database Check Failed</p>
                    <p className="mt-1 text-[11px]">{scanError}</p>
                  </div>
                </div>
              )}

              <button
                onClick={() => {
                  setScanResult(null);
                  setFoundAsset(null);
                  setFoundLivestock(null);
                  setScanError(null);
                }}
                className="w-full bg-emerald-800 hover:bg-emerald-950 text-white font-semibold py-2 rounded-lg transition-all cursor-pointer font-sans"
              >
                Scan Another Tag
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
