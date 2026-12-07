"use client";
import { useState, useEffect } from "react";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";

export default function Home() {
  const [user, setUser] = useState<any>(null);
  const [marquee, setMarquee] = useState("Loading announcements...");

  useEffect(() => {
    // Force cache bust on every version push
    fetch('/api/settings', { cache: 'no-store' })
      .then(res => res.json())
      .then(data => {
        if (data.success && data.settings) {
          const m = data.settings.find((s: any) => s.key === 'marquee_text');
          if (m) setMarquee(m.value);
        }
      });
  }, []);

  return (
    <main className="min-h-screen bg-[#050b14] text-white font-sans selection:bg-amber-400 selection:text-black flex flex-col items-center">
      <header className="bg-black border-b-4 border-amber-400 sticky top-0 z-50 w-[97%] rounded-b-xl overflow-hidden mt-2">
        <div className="w-full flex flex-col items-center">
          <img src="/banner.png" alt="Ifesokan CDA" className="w-full object-cover" />
        </div>
        <div className="bg-amber-500 text-black font-black text-sm py-1.5 overflow-hidden whitespace-nowrap border-t-2 border-black">
          <div className="animate-marquee inline-block">
            {marquee} &nbsp;&nbsp;&nbsp; {marquee}
          </div>
        </div>
      </header>

      <div className="w-[97%] mx-auto mt-4 pb-10">
        {!user ? (
          <Login onLogin={(u) => setUser(u)} />
        ) : (
          <Dashboard user={user} onLogout={() => setUser(null)} />
        )}
      </div>
      
      <footer className="bg-black border-t-2 border-gray-800 p-3 text-center text-xs font-black text-amber-200 mt-auto w-full">
        Ifesokan CDA 2026 by The Ideal Schools* 08055535925. | <span className="text-green-400">v1.0.0</span>
      </footer>

      <style jsx global>{`
        @keyframes marquee {
          0% { transform: translateX(100%); }
          100% { transform: translateX(-100%); }
        }
        .animate-marquee { animation: marquee 25s linear infinite; }
        
        input, select, textarea {
          color: black !important;
          background-color: white !important;
          font-weight: bold;
        }
      `}</style>
    </main>
  );
}