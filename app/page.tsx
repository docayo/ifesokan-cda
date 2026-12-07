"use client";
import { useState, useEffect } from "react";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";

export default function Home() {
  const [user, setUser] = useState<any>(null);
  const [marquee, setMarquee] = useState("Loading announcements...");
  const [isAuthorizedView, setIsAuthorizedView] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    
    // If they have ?super=1, show the portal and clear stubborn caches
    if (params.get("super") === "1") {
      setIsAuthorizedView(true);
      
      // Force clear Service Worker and Caches for returning users
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.getRegistrations().then(function(registrations) {
          for(let registration of registrations) {
            registration.unregister();
          }
        });
      }
      if ('caches' in window) {
        caches.keys().then(function(names) {
          for (let name of names) caches.delete(name);
        });
      }
    }

    fetch('/api/settings', { cache: 'no-store' })
      .then(res => res.json())
      .then(data => {
        if (data.success && data.settings) {
          const m = data.settings.find((s: any) => s.key === 'marquee_text');
          if (m) setMarquee(m.value);
        }
      });
  }, []);

  // THE WARNING SCREEN (For hackers)
  if (!isAuthorizedView) {
    return (
      <main className="h-screen w-screen bg-black text-white flex flex-col items-center justify-center overflow-hidden p-4">
        <div className="w-[95%] h-[50vh] flex justify-center mb-4">
          <img 
            src="/419.png" 
            alt="Warning" 
            className="w-full h-full object-contain border-4 border-red-600 rounded-lg shadow-[0_0_50px_rgba(255,0,0,0.5)]"
          />
        </div>

        <div className="w-[90%] text-center">
          <p className="text-xl sm:text-3xl md:text-4xl font-black text-red-500 leading-tight uppercase tracking-wider drop-shadow-[0_0_10px_rgba(255,0,0,0.8)]">
            Ifesokan CDA Executive Under The Chairmanship of Dr AYOOLA, Warns You to
          </p>
          <p className="text-4xl sm:text-6xl md:text-8xl font-black text-white my-2 underline decoration-red-600 decoration-8 uppercase tracking-widest drop-shadow-[0_0_20px_rgba(255,255,255,0.8)]">
            "STAY-CLEAR"
          </p>
          <p className="text-lg sm:text-2xl md:text-3xl font-black text-red-500 uppercase tracking-wider drop-shadow-[0_0_10px_rgba(255,0,0,0.8)]">
            or be prosecuted.
          </p>
        </div>
      </main>
    );
  }

  // THE ACTUAL PORTAL (For Operators)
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
        Ifesokan CDA 2026 by The Ideal Schools* 08055535925. | <span className="text-green-400">v1.0.14</span>
      </footer>
    </main>
  );
}
