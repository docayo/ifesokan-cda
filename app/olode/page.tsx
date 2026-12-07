﻿"use client";
import { useState, useEffect } from "react";

export default function Olode() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/public").then(res => res.json()).then(d => { setData(d); setLoading(false); });
  }, []);

  return (
    <div className="min-h-screen bg-[#050b14] text-white font-sans flex flex-col items-center">
      <header className="bg-black border-b-4 border-amber-400 sticky top-0 z-50 w-[97%] rounded-b-xl overflow-hidden mt-2 mb-4">
        <div className="w-full flex flex-col items-center">
          <img src="/banner.png" alt="Ifesokan CDA" className="w-full object-cover" />
        </div>
      </header>

      <div className="w-[97%] max-w-5xl bg-black border-2 border-amber-400 rounded-xl overflow-hidden shadow-2xl">
        <div className="p-6 text-center border-b-2 border-amber-400 bg-gray-900">
          <h1 className="text-2xl font-black text-amber-300 uppercase tracking-widest">CDA Security & Electricity Maintenance Dues Defaulters.</h1>
        </div>
        <div className="p-4">
          {loading ? (
            <p className="text-center font-bold text-amber-300 py-10">Loading records...</p>
          ) : !data?.success ? (
            <p className="text-center font-bold text-red-500 py-10">{data?.message || "List is not available."}</p>
          ) : data.debtors.length === 0 ? (
            <p className="text-center font-bold text-green-500 py-10">All accounts are currently up to date!</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse text-amber-100">
                <thead>
                  <tr className="bg-gray-900 text-amber-300 uppercase text-xs">
                    <th className="p-3 border border-gray-700">Street</th>
                    <th className="p-3 border border-gray-700">House No</th>
                    <th className="p-3 border border-gray-700">House Name</th>
                    <th className="p-3 border border-gray-700">Paid Till</th><th className="p-3 border border-gray-700">Benchmark</th>
                    <th className="p-3 border border-gray-700">Months</th>
                    <th className="p-3 border border-gray-700">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {data.debtors.map((d: any, i: number) => (
                    <tr key={i} className="hover:bg-gray-900 font-bold">
                      <td className="p-3 border border-gray-800">{d.street}</td>
                      <td className="p-3 border border-gray-800">{d.houseNo}</td>
                      <td className="p-3 border border-gray-800">{d.houseName}</td>
                      <td className="p-3 border border-gray-800 text-green-400">{d.paidTill}</td><td className="p-3 border border-gray-800">{d.dueDate}</td>
                      <td className="p-3 border border-gray-800 text-center">{d.monthsExpected}</td>
                      <td className="p-3 border border-gray-800 text-red-400">&#8358;{d.amountExpected.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

