"use client";
import { useEffect } from "react";

export default function Home() {
  // Force cache clear for this page
  useEffect(() => {
    fetch('/api/settings', { cache: 'no-store' });
  }, []);

  return (
    <main className="min-h-screen bg-black text-white flex flex-col items-center justify-start overflow-x-hidden">
      
      {/* 419 Image (95% width) */}
      <div className="w-[95%] flex justify-center mt-6">
        <img 
          src="/419.jpeg" 
          alt="Warning" 
          className="w-[95%] object-contain border-4 border-red-600 rounded-lg shadow-[0_0_50px_rgba(255,0,0,0.5)]"
        />
      </div>

      {/* 90% width warning text */}
      <div className="w-[90%] my-10 text-center">
        <p className="text-3xl sm:text-5xl md:text-6xl font-black text-red-500 leading-tight uppercase tracking-wider drop-shadow-[0_0_10px_rgba(255,0,0,0.8)]">
          Ifesokan CDA Executive Under The Chairmanship of Dr AYOOLA, Warns You to
        </p>
        <p className="text-5xl sm:text-7xl md:text-8xl font-black text-white mt-6 underline decoration-red-600 decoration-8 uppercase tracking-widest drop-shadow-[0_0_20px_rgba(255,255,255,0.8)]">
          "STAY-CLEAR"
        </p>
        <p className="text-2xl sm:text-4xl md:text-5xl font-black text-red-500 mt-6 uppercase tracking-wider drop-shadow-[0_0_10px_rgba(255,0,0,0.8)]">
          or be prosecuted.
        </p>
      </div>

    </main>
  );
}