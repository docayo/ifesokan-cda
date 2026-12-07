"use client";
import { useState } from "react";

export default function Login({ onLogin }: { onLogin: (user: any) => void }) {
  const [passkey, setPasskey] = useState("");
  const [pin, setPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [step, setStep] = useState(1);
  const [opData, setOpData] = useState<any>(null);
  const [error, setError] = useState("");

  const handlePasskey = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/auth/verify-passkey", {
      method: "POST",
      body: JSON.stringify({ passkey }),
    });
    const data = await res.json();
    if (data.success) {
      setOpData(data.operator);
      if (data.requirePinChange) setStep(3);
      else setStep(2);
    } else {
      setError(data.message);
    }
  };

  const handlePin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/auth/verify-pin", {
      method: "POST",
      body: JSON.stringify({
        id: opData.id,
        currentPin: pin,
        newPin: newPin,
      }),
    });
    const data = await res.json();
    if (data.success) {
      // Ensure permissions is ALWAYS a valid object, never null/undefined
      let safePerms = {};
      try {
        if (data.permissions && typeof data.permissions === 'object') {
          safePerms = data.permissions;
        }
      } catch (e) {
        console.error("Failed to parse permissions", e);
      }

      onLogin({ 
        ...opData, 
        isSuperAdmin: opData.role === "SUPER_ADMIN",
        permissions: safePerms 
      });
    } else {
      setError(data.message);
    }
  };

  return (
    <section className="bg-gray-900 border-4 border-amber-400 rounded-xl p-5 shadow-2xl mt-4 max-w-md mx-auto">
      <h2 className="text-xl font-black text-amber-300 mb-4 text-center uppercase tracking-wider">
        {step === 1 ? "Operator Login" : step === 2 ? "Security PIN" : "Create New PIN"}
      </h2>
      
      {error && <p className="text-red-400 font-bold text-center mb-3">{error}</p>}

      {step === 1 && (
        <form onSubmit={handlePasskey} className="space-y-4">
          <div>
            <label className="block text-xs font-black uppercase text-amber-300 mb-1">Passkey (Phone Number)</label>
            <input type="text" value={passkey} onChange={(e) => setPasskey(e.target.value)} required className="w-full p-3 rounded text-lg text-black font-black" placeholder="Enter Phone Number" />
          </div>
          <button type="submit" className="w-full py-3.5 bg-amber-400 hover:bg-amber-500 text-black font-black rounded uppercase transition">Proceed to PIN</button>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={handlePin} className="space-y-4">
          <p className="text-xs text-amber-200 font-bold text-center">Enter your 4-digit security PIN.</p>
          <div>
            <label className="block text-xs font-black uppercase text-amber-300 mb-1">Current PIN</label>
            <input type="password" maxLength={4} value={pin} onChange={(e) => setPin(e.target.value)} required className="w-full p-3 rounded text-lg text-black font-black text-center" placeholder="****" />
          </div>
          <button type="submit" className="w-full py-3.5 bg-amber-400 hover:bg-amber-500 text-black font-black rounded uppercase transition">Complete Login</button>
        </form>
      )}

      {step === 3 && (
        <form onSubmit={handlePin} className="space-y-4">
          <p className="text-xs text-amber-200 font-bold text-center">First-time login detected. Please create a new 4-digit PIN.</p>
          <div>
            <label className="block text-xs font-black uppercase text-amber-300 mb-1">New 4-Digit PIN</label>
            <input type="password" maxLength={4} value={newPin} onChange={(e) => setNewPin(e.target.value)} required className="w-full p-3 rounded text-lg text-black font-black text-center" placeholder="****" />
          </div>
          <button type="submit" className="w-full py-3.5 bg-amber-400 hover:bg-amber-500 text-black font-black rounded uppercase transition">Set PIN & Login</button>
        </form>
      )}
    </section>
  );
}