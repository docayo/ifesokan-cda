"use client";
import { useState, useEffect } from "react";

export default function SuperAdminTab({ user }: { user: any }) {
  const [settings, setSettings] = useState<any>({});
  const [msg, setMsg] = useState("");
  const [residents, setResidents] = useState<any[]>([]);
  const [exceptions, setExceptions] = useState<string[]>([]);
  const [showExceptions, setShowExceptions] = useState(false);

  const d = new Date();
  const currentPasscode = String(d.getMonth() + 1).padStart(2, '0') + d.getFullYear();
  const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'https://yourdomain.com';

  const perms = user?.permissions || {};
  
  const canSeeMarquee = perms.marquee_editor?.r === true;
  const canWriteMarquee = perms.marquee_editor?.w === true;
  
  const canSeeFinancials = perms.financial_settings?.r === true;
  const canWriteFinancials = perms.financial_settings?.w === true;
  
  const canSeePublicDebtors = perms.public_debtors_control?.r === true;
  const canWritePublicDebtors = perms.public_debtors_control?.w === true;

  useEffect(() => {
    if (canSeeMarquee || canSeeFinancials || canSeePublicDebtors) {
      fetch("/api/settings").then(r => r.json()).then(d => {
        if (d.success) {
          const obj: any = {};
          d.settings.forEach((s: any) => obj[s.key] = s.value);
          setSettings(obj);
        }
      });
    }
  }, [canSeeMarquee, canSeeFinancials, canSeePublicDebtors]);

  const loadExceptions = () => {
    fetch("/api/exceptions").then(r => r.json()).then(d => setExceptions(d.exceptions || []));
    fetch("/api/residents").then(r => r.json()).then(d => setResidents(d.residents || []));
    setShowExceptions(true);
  };

  const toggleException = async (residentId: string) => {
    if (!canWritePublicDebtors) return alert("No write access.");
    const isExcepted = exceptions.includes(residentId);
    await fetch("/api/exceptions", { method: "POST", body: JSON.stringify({ residentId, isExcepted }) });
    if (isExcepted) setExceptions(exceptions.filter(id => id !== residentId));
    else setExceptions([...exceptions, residentId]);
  };

  const save = async (specificKey?: string) => {
    setMsg("Saving...");
    const payload = specificKey ? { [specificKey]: settings[specificKey] } : settings;
    const res = await fetch("/api/settings", { method: "POST", body: JSON.stringify(payload) });
    const data = await res.json();
    setMsg(data.message);
    setTimeout(() => setMsg(""), 3000);
  };

  return (
    <div className="space-y-6 text-sm">
      <div className="border-b-2 border-purple-500 pb-2">
        <h2 className="text-xl font-black text-purple-400 uppercase tracking-widest">Admin Control</h2>
        <p className="text-xs text-amber-200">System Variables, URLs, and Security</p>
      </div>
      
      {msg && <p className="text-green-400 font-bold bg-green-900/30 p-2 rounded border border-green-500">{msg}</p>}

      {canSeeMarquee && (
        <div className="bg-black border border-gray-700 p-4 rounded-lg space-y-3">
          <h3 className="font-black text-amber-300">Marquee Editor (Shows on All Pages)</h3>
          <textarea rows={3} value={settings.marquee_text || ""} onChange={e => setSettings({...settings, marquee_text: e.target.value})} disabled={!canWriteMarquee} className="w-full p-2 rounded text-black font-bold disabled:opacity-50" />
          {canWriteMarquee && <button onClick={() => save('marquee_text')} className="bg-amber-600 hover:bg-amber-500 text-white font-black px-4 py-2 rounded shadow uppercase text-xs">Save Marquee Only</button>}
        </div>
      )}

      {(canSeeFinancials || canSeePublicDebtors) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {canSeeFinancials && (
            <div className="bg-black border border-gray-700 p-4 rounded-lg space-y-3">
              <h3 className="font-black text-amber-300">Financial Settings</h3>
              <label className="block text-xs">Monthly Due (&#8358;)</label>
              <input type="number" value={settings.monthly_due || "1300"} onChange={e => setSettings({...settings, monthly_due: e.target.value})} disabled={!canWriteFinancials} className="w-full p-2 rounded text-black font-bold disabled:opacity-50" />
              
              <label className="block text-xs mt-2">Debtors Due Date (YYYY-MM-DD)</label>
              <input type="date" value={settings.due_date || "2026-12-31"} onChange={e => setSettings({...settings, due_date: e.target.value})} disabled={!canWriteFinancials} className="w-full p-2 rounded text-black font-bold disabled:opacity-50" />
            </div>
          )}

          {canSeePublicDebtors && (
            <div className="bg-black border border-gray-700 p-4 rounded-lg space-y-3">
              <h3 className="font-black text-red-400">Public Debtors List (/olode)</h3>
              <p className="text-xs text-gray-400">Toggle this to publish or hide the public debtors list.</p>
              <button onClick={() => setSettings({...settings, publish_debtors: settings.publish_debtors === 'true' ? 'false' : 'true'})} disabled={!canWritePublicDebtors} className={"w-full py-2 font-black uppercase rounded disabled:opacity-50 " + (settings.publish_debtors === 'true' ? 'bg-green-600 text-white' : 'bg-red-600 text-white')}>
                {settings.publish_debtors === 'true' ? "Published (Click to Hide)" : "Hidden (Click to Publish)"}
              </button>
              
              {canWritePublicDebtors && (
                <button onClick={loadExceptions} className="w-full py-2 mt-2 bg-gray-700 text-white font-black uppercase rounded hover:bg-gray-600">Manage Debtor Exceptions</button>
              )}
            </div>
          )}
        </div>
      )}

      {showExceptions && canWritePublicDebtors && (
        <div className="bg-black border border-gray-700 p-4 rounded-lg space-y-3">
          <h3 className="font-black text-amber-300">Debtor Exceptions (Grouped by Street)</h3>
          <div className="max-h-96 overflow-y-auto border border-gray-700 rounded p-2 bg-black space-y-2">
            {Object.entries(
              [...residents].sort((a, b) => {
                if (a.line !== b.line) return a.line.localeCompare(b.line);
                const numA = parseInt(a.residentId.replace(/\D/g, '')) || 9999;
                const numB = parseInt(b.residentId.replace(/\D/g, '')) || 9999;
                if (numA !== numB) return numA - numB;
                return a.residentId.localeCompare(b.residentId);
              }).reduce((groups: Record<string, any[]>, r) => {
                const street = r.streetName || "Unknown Street";
                if (!groups[street]) groups[street] = [];
                groups[street].push(r);
                return groups;
              }, {})
            ).map(([street, group]) => (
              <details key={street} className="border border-gray-600 rounded bg-gray-900">
                <summary className="p-3 cursor-pointer font-black text-amber-300 uppercase hover:bg-gray-800 select-none">
                  {street} ({group.length} Houses)
                </summary>
                <div className="p-2 space-y-1 bg-black border-t border-gray-700">
                  {group.map(r => (
                    <label key={r.id} className="flex items-center space-x-3 p-2 hover:bg-gray-800 rounded cursor-pointer border-b border-gray-800 last:border-0">
                      <input type="checkbox" checked={exceptions.includes(r.id)} onChange={() => toggleException(r.id)} className="w-4 h-4 text-amber-500 rounded" />
                      <span className="text-white font-bold">{r.houseName || r.residentName}</span>
                      <span className="text-gray-400 text-xs">({r.houseNumber || r.residentId})</span>
                    </label>
                  ))}
                </div>
              </details>
            ))}
          </div>
        </div>
      )}

      {(canSeeMarquee || canSeeFinancials || canSeePublicDebtors) && (
        <button onClick={() => save()} className="w-full py-3 bg-purple-600 hover:bg-purple-500 text-white font-black uppercase rounded shadow-lg">Save All Settings</button>
      )}

      <div className="bg-black border border-gray-700 p-4 rounded-lg space-y-3">
        <h3 className="font-black text-amber-300">System URLs & Passcodes</h3>
        <ul className="space-y-2 text-xs text-gray-300 font-mono break-all">
          <li>Public Debtors: <a href={baseUrl + "/olode"} target="_blank" className="text-amber-400 hover:underline">{baseUrl}/olode</a></li>
          <li>Directory Link: <a href={baseUrl + "/ifesokan"} target="_blank" className="text-amber-400 hover:underline">{baseUrl}/ifesokan</a></li>
          <li className="p-2 bg-gray-900 border border-gray-700 rounded mt-2">
            <strong className="text-white">Current Directory Passcode:</strong> <span className="text-xl text-green-400 font-black ml-2">{currentPasscode}</span>
          </li>
        </ul>
      </div>
    </div>
  );
}