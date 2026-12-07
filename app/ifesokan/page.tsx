"use client";
import { useState } from "react";
import { db, refreshLocalCache } from "../lib/offline-db";

export default function DirectoryAccess() {
  const [passcode, setPasscode] = useState("");
  const [granted, setGranted] = useState(false);
  const [error, setError] = useState("");
  const [residents, setResidents] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const d = new Date();
    const expected = String(d.getMonth() + 1).padStart(2, '0') + d.getFullYear();
    if (passcode === expected) {
      setGranted(true);
      setLoading(true);
      let localData = await db.residents.toArray();
      if (localData.length === 0) localData = await refreshLocalCache();
      setResidents(localData || []);
      setLoading(false);
    } else {
      setError("Invalid Access Code");
    }
  };

  const togglePowerCode = async (residentId: string, color: string, currentCodes: string[] = []) => {
    const newCodes = currentCodes.includes(color) 
      ? currentCodes.filter(c => c !== color) 
      : [...currentCodes, color];
    
    // Update local state
    setResidents(prev => prev.map(r => r.id === residentId ? { ...r, powerCodes: newCodes } : r));
    
    // Update IndexedDB
    await db.residents.update(residentId, { powerCodes: newCodes });
    
    // Sync to Supabase
    if (navigator.onLine) {
      await fetch("/api/residents/powercode", {
        method: "POST",
        body: JSON.stringify({ id: residentId, powerCodes: newCodes })
      });
    }
  };

  if (!granted) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-black p-4">
        <div className="w-[97%] max-w-md bg-gray-900 border-2 border-amber-400 p-6 rounded-xl text-center shadow-2xl">
          <img src="/banner.png" alt="Ifesokan CDA" className="w-full mb-6 opacity-80" />
          <h1 className="text-xl font-black text-amber-300 uppercase mb-6">Directory Access</h1>
          <form onSubmit={handleVerify} className="space-y-4">
            <input type="password" placeholder="Enter Code" value={passcode} onChange={e => setPasscode(e.target.value)} className="w-full p-3 rounded text-center text-2xl font-black" maxLength={6} />
            {error && <p className="text-red-500 font-bold text-sm">{error}</p>}
            <button type="submit" className="w-full py-3 bg-amber-400 text-black font-black uppercase rounded">Access</button>
          </form>
        </div>
      </div>
    );
  }

  const sortedResidents = [...residents].sort((a, b) => {
    if (a.line !== b.line) return a.line.localeCompare(b.line);
    const numA = parseInt(a.residentId.replace(/\D/g, '')) || 9999;
    const numB = parseInt(b.residentId.replace(/\D/g, '')) || 9999;
    if (numA !== numB) return numA - numB;
    return a.residentId.localeCompare(b.residentId);
  });

  const streetGroups: Record<string, any[]> = {};
  sortedResidents.forEach(r => {
    const street = r.streetName || "Unknown Street";
    if (!streetGroups[street]) streetGroups[street] = [];
    streetGroups[street].push(r);
  });

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4 flex flex-col items-center">
      <div className="w-[97%] max-w-6xl">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-black text-amber-300">Community Directory</h1>
          <button onClick={() => setGranted(false)} className="text-xs bg-red-600 px-3 py-1 rounded font-bold">Lock</button>
        </div>
        {loading ? (
          <p className="text-center text-amber-300 font-bold py-10">Loading records...</p>
        ) : (
          <div className="space-y-4">
            {Object.entries(streetGroups).map(([street, group]) => (
              <details key={street} className="bg-black border border-amber-400 rounded-lg overflow-hidden">
                <summary className="p-4 cursor-pointer font-black text-amber-300 uppercase hover:bg-gray-800 select-none flex justify-between">
                  <span>{street}</span>
                  <span className="text-xs text-gray-500">{group.length} Houses</span>
                </summary>
                <div className="bg-gray-900 border-t border-gray-700">
                  {group.map(r => (
                    <div key={r.id} className="p-3 border-b border-gray-800 last:border-0 hover:bg-gray-800 transition flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                      <div>
                        <h4 className="font-bold text-white text-sm">{r.residentName}</h4>
                        <p className="text-xs text-amber-100">House No: {r.houseNumber || r.residentId} | House Name: {r.houseName || 'N/A'}</p>
                        <p className="text-xs font-black text-amber-300 mt-1">Paid Till: {r.paidTill}</p>
                      </div>
                      
                      <div className="flex space-x-3 bg-gray-900 p-2 rounded border border-gray-700">
                        {["RED", "BLUE", "YELLOW"].map(color => {
                          const isChecked = r.powerCodes?.includes(color);
                          const colorClass = color === "RED" ? "bg-red-500" : color === "BLUE" ? "bg-blue-500" : "bg-yellow-400";
                          return (
                            <label key={color} className="flex flex-col items-center cursor-pointer">
                              <div className={`w-6 h-6 rounded-full ${colorClass} border-2 ${isChecked ? 'border-white' : 'border-transparent'} mb-1 shadow`}></div>
                              <input type="checkbox" checked={isChecked || false} onChange={() => togglePowerCode(r.id, color, r.powerCodes)} className="w-4 h-4 cursor-pointer" />
                              <span className="text-[9px] font-black mt-1 text-amber-100">{color}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </details>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}