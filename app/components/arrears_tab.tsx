"use client";
import { useState, useEffect } from "react";

export default function ArrearsTab() {
  const [line, setLine] = useState("ALL");
  const [month, setMonth] = useState("DEC");
  const [year, setYear] = useState(new Date().getFullYear());
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchArrears = async () => {
    setLoading(true);
    const res = await fetch(`/api/arrears?line=${line}&month=${month}&year=${year}`);
    const data = await res.json();
    if (data.success) setResults(data.records);
    setLoading(false);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-black text-amber-300 mb-1">Line Selection</label>
          <select value={line} onChange={(e) => setLine(e.target.value)} className="w-full p-2.5 rounded text-black font-black">
            <option value="ALL">ALL LINES</option>
            <option value="A">LINE A</option><option value="B">LINE B</option>
            <option value="C">LINE C</option><option value="D">LINE D</option>
            <option value="E">LINE E</option><option value="F">LINE F</option>
            <option value="G">LINE G</option><option value="H">LINE H</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-black text-amber-300 mb-1">Cut Month</label>
          <select value={month} onChange={(e) => setMonth(e.target.value)} className="w-full p-2.5 rounded text-black font-black">
            {["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"].map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-black text-amber-300 mb-1">Cut Year</label>
          <input type="number" value={year} onChange={(e) => setYear(Number(e.target.value))} className="w-full p-2.5 rounded text-black font-black" />
        </div>
      </div>
      
      <button onClick={fetchArrears} className="w-full py-3 bg-amber-400 text-black font-black uppercase rounded hover:bg-amber-500">
        Calculate Outstanding Arrears
      </button>

      <div className="space-y-2 max-h-[500px] overflow-y-auto mt-4">
        {loading && <p className="text-center text-amber-300 font-bold py-4">Calculating...</p>}
        {!loading && results.length > 0 && (
          <p className="text-amber-300 font-black bg-black p-2 rounded border border-amber-400">
            Total Delinquent Accounts: {results.length}
          </p>
        )}
        {!loading && results.length === 0 && <p className="text-center text-amber-100 font-bold py-4">No delinquent accounts found.</p>}
        
        {results.map((r, i) => (
          <div key={i} className="bg-black border-l-8 border-red-500 border border-gray-700 rounded-lg p-3 flex flex-col sm:flex-row justify-between items-start sm:items-center">
            <div>
              <div className="font-black text-white text-base">{r.residentName} ({r.residentId})</div>
              <div className="text-amber-200 text-xs font-bold">{r.line} - {r.streetName}</div>
              <div className="text-amber-100 text-xs mt-1 font-semibold">Paid Till: <span className="text-amber-300">{r.paidTillStatus}</span></div>
            </div>
            <div className="text-right mt-2 sm:mt-0">
              <div className="text-red-400 font-black text-lg">₦{r.arrearsOwed.toLocaleString()}</div>
              <div className="text-xs font-black text-amber-200">{r.monthsDelinquent} Months Delinquent</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
