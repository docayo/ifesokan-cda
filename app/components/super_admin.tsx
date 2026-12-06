"use client";
import { useState, useEffect } from "react";

export default function SuperAdminTab() {
  const [settings, setSettings] = useState<any>({});
  const [msg, setMsg] = useState("");

  // Dynamic Passcode calculation
  const d = new Date();
  const currentPasscode = String(d.getMonth() + 1).padStart(2, '0') + d.getFullYear();

  useEffect(() => {
    fetch("/api/settings").then(r => r.json()).then(d => {
      if (d.success) {
        const obj: any = {};
        d.settings.forEach((s: any) => obj[s.key] = s.value);
        setSettings(obj);
      }
    });
  }, []);

  const save = async () => {
    setMsg("Saving...");
    const res = await fetch("/api/settings", { method: "POST", body: JSON.stringify(settings) });
    const data = await res.json();
    setMsg(data.message);
    setTimeout(() => setMsg(""), 3000);
  };

  return (
    <div className="space-y-6 text-sm">
      <div className="border-b-2 border-purple-500 pb-2">
        <h2 className="text-xl font-black text-purple-400 uppercase tracking-widest">Super Admin Control</h2>
        <p className="text-xs text-amber-200">System Variables, URLs, and Security</p>
      </div>
      
      {msg && <p className="text-green-400 font-bold bg-green-900/30 p-2 rounded border border-green-500">{msg}</p>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-black border border-gray-700 p-4 rounded-lg space-y-3">
          <h3 className="font-black text-amber-300">Marquee Editor</h3>
          <textarea rows={3} value={settings.marquee_text || ""} onChange={e => setSettings({...settings, marquee_text: e.target.value})} className="w-full p-2 rounded text-black font-bold" />
        </div>

        <div className="bg-black border border-gray-700 p-4 rounded-lg space-y-3">
          <h3 className="font-black text-amber-300">Financial Settings</h3>
          <label className="block text-xs">Monthly Due (₦)</label>
          <input type="number" value={settings.monthly_due || "1300"} onChange={e => setSettings({...settings, monthly_due: e.target.value})} className="w-full p-2 rounded text-black font-bold" />
          
          <label className="block text-xs mt-2">Debtors Due Date (YYYY-MM-DD)</label>
          <input type="date" value={settings.due_date || "2026-12-31"} onChange={e => setSettings({...settings, due_date: e.target.value})} className="w-full p-2 rounded text-black font-bold" />
        </div>
      </div>

      <div className="bg-black border border-gray-700 p-4 rounded-lg space-y-3">
        <h3 className="font-black text-red-400">Public Debtors List (/olode)</h3>
        <p className="text-xs text-gray-400">Toggle this to publish or hide the public debtors list.</p>
        <button onClick={() => setSettings({...settings, publish_debtors: settings.publish_debtors === 'true' ? 'false' : 'true'})} className={"w-full py-2 font-black uppercase rounded " + (settings.publish_debtors === 'true' ? 'bg-green-600 text-white' : 'bg-red-600 text-white')}>
          {settings.publish_debtors === 'true' ? "Published (Click to Hide)" : "Hidden (Click to Publish)"}
        </button>
      </div>

      <div className="bg-black border border-gray-700 p-4 rounded-lg space-y-3">
        <h3 className="font-black text-amber-300">System URLs & Passcodes</h3>
        <ul className="space-y-2 text-xs text-gray-300 font-mono break-all">
          <li>Public Debtors: <span className="text-amber-400">https://yourdomain.com/olode</span></li>
          <li>Directory Link: <span className="text-amber-400">https://yourdomain.com/ifesokan</span></li>
          <li className="p-2 bg-gray-900 border border-gray-700 rounded mt-2">
            <strong className="text-white">Current Directory Passcode:</strong> <span className="text-xl text-green-400 font-black ml-2">{currentPasscode}</span>
          </li>
        </ul>
      </div>

            <div className="bg-black border border-gray-700 p-4 rounded-lg space-y-3 mt-4">
        <h3 className="font-black text-amber-300">Quick Links (Project URLs)</h3>
        <ul className="space-y-2 text-xs text-gray-300 font-mono break-all">
          <li className="p-2 bg-gray-900 rounded border border-gray-700">
            <strong className="text-white">Main Portal:</strong> <a href="/" target="_blank" className="text-amber-400 hover:underline">https://yourdomain.com/</a>
          </li>
          <li className="p-2 bg-gray-900 rounded border border-gray-700">
            <strong className="text-white">Public Debtors:</strong> <a href="/olode" target="_blank" className="text-amber-400 hover:underline">https://yourdomain.com/olode</a>
          </li>
          <li className="p-2 bg-gray-900 rounded border border-gray-700">
            <strong className="text-white">Directory:</strong> <a href="/ifesokan" target="_blank" className="text-amber-400 hover:underline">https://yourdomain.com/ifesokan</a>
          </li>
        </ul>
      </div>

    </div>
  );
}

