"use client";
import { useState, useEffect } from "react";
import { db, refreshLocalCache } from "../lib/offline-db";

export default function SearchTab({ user }: { user: any }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [selectedResident, setSelectedResident] = useState<any>(null);
  const [paymentForm, setPaymentForm] = useState({ paymentDate: "", amountPaid: "", paidTillStatus: "", remarks: "", updatedResidentId: "", updatedResidentName: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const loadLocal = async () => {
      let localData = await db.residents.toArray();
      
      // If cache is empty, fetch from Supabase
      if (localData.length === 0) {
        localData = await refreshLocalCache();
      }
      
      setResults(localData || []);
      setLoading(false);
      
      // Background sync
      refreshLocalCache().then((newData) => {
        if (newData) setResults(newData);
      });
    };
    loadLocal();
  }, []);

  useEffect(() => {
    if (query === "") {
      db.residents.toArray().then(setResults);
    } else {
      db.residents.filter(r => 
        r.residentName.toLowerCase().includes(query.toLowerCase()) ||
        r.residentId.toLowerCase().includes(query.toLowerCase()) ||
        r.line.toLowerCase().includes(query.toLowerCase())
      ).toArray().then(setResults);
    }
  }, [query]);

  const openModal = (resident: any) => {
    setSelectedResident(resident);
    setPaymentForm({
      paymentDate: new Date().toISOString().split('T')[0],
      amountPaid: "",
      paidTillStatus: "",
      remarks: "",
      updatedResidentId: resident.residentId,
      updatedResidentName: resident.residentName
    });
  };

  const submitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);

    const payload = {
      ...paymentForm,
      rowIndex: selectedResident.id,
      line: selectedResident.line,
      streetName: selectedResident.streetName,
      operatorName: user.name,
      operatorRole: user.role
    };

    await db.residents.update(selectedResident.id, {
      last_pay_date: paymentForm.paymentDate,
      last_amount_paid: paymentForm.amountPaid,
      paid_till: paymentForm.paidTillStatus,
      remarks: paymentForm.remarks
    });

    if (navigator.onLine) {
      try {
        await fetch("/api/residents/payment", { method: "POST", body: JSON.stringify(payload) });
        alert("Payment recorded!");
      } catch (err) {
        await db.syncQueue.add({ actionType: 'PAYMENT', payload, timestamp: Date.now() });
        alert("Offline. Saved locally.");
      }
    } else {
      await db.syncQueue.add({ actionType: 'PAYMENT', payload, timestamp: Date.now() });
      alert("Offline. Saved locally.");
    }

    setSelectedResident(null);
    setIsSubmitting(false);
    db.residents.toArray().then(setResults);
  };

  return (
    <div className="space-y-4 relative">
      <div className="flex gap-2">
        <input 
          type="text" 
          placeholder="Search by Name, Line, or Resident ID..." 
          value={query} 
          onChange={(e) => setQuery(e.target.value)} 
          className="flex-grow p-3 rounded text-black font-black text-lg" 
        />
        <button onClick={async () => {
          setLoading(true);
          const data = await refreshLocalCache();
          if(data) setResults(data);
          setLoading(false);
        }} className="bg-amber-500 px-4 text-black font-black rounded text-sm uppercase">Refresh</button>
      </div>
      
      <div className="space-y-3 max-h-[600px] overflow-y-auto">
        {loading && <p className="text-center text-amber-300 font-bold py-4">Syncing local database...</p>}
        {!loading && results.length === 0 && <p className="text-center text-amber-100 font-bold py-4">No residents found. Please click Refresh.</p>}
        
        {results.map(r => (
          <div key={r.id} className="bg-black border-2 border-amber-400 rounded-lg p-3 flex flex-col sm:flex-row justify-between items-start sm:items-center">
            <div>
              <div className="flex items-center space-x-2">
                <span className="bg-amber-400 text-black px-2 py-0.5 font-black text-xs rounded">{r.line}</span>
                <span className="font-black text-white">{r.residentName}</span>
                <span className="text-xs text-amber-200">ID: {r.residentId}</span>
              </div>
              <p className="text-xs text-amber-100 font-bold mt-1">{r.streetName}</p>
              <div className="text-xs text-amber-300 font-black mt-2 bg-gray-900 p-2 rounded border border-amber-400">
                Paid Till: {r.paidTill} | Last Paid: ₦{r.lastAmountPaid} ({r.lastPayDate})
              </div>
            </div>
            <button onClick={() => openModal(r)} className="w-full sm:w-auto mt-3 sm:mt-0 py-2 px-4 bg-amber-400 hover:bg-amber-500 text-black font-black text-xs uppercase rounded shadow">
              Update Payment
            </button>
          </div>
        ))}
      </div>

      {selectedResident && (
        <div className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-3 overflow-y-auto">
          <div className="bg-gray-900 border-4 border-amber-400 rounded-xl p-5 max-w-md w-full space-y-4 my-8 shadow-2xl">
            <div className="flex justify-between items-center border-b-2 border-gray-800 pb-2">
              <h3 className="text-base font-black text-amber-300 uppercase">Update Resident & Record Payment</h3>
              <button onClick={() => setSelectedResident(null)} className="text-amber-300 font-black text-2xl">&times;</button>
            </div>
            
            <form onSubmit={submitPayment} className="space-y-3 text-xs">
              <div>
                <label className="block font-black text-amber-300 mb-1">Resident ID</label>
                <input type="text" required value={paymentForm.updatedResidentId} onChange={e => setPaymentForm({...paymentForm, updatedResidentId: e.target.value})} className="w-full p-2.5 rounded text-sm" />
              </div>
              <div>
                <label className="block font-black text-amber-300 mb-1">Resident Name</label>
                <input type="text" required value={paymentForm.updatedResidentName} onChange={e => setPaymentForm({...paymentForm, updatedResidentName: e.target.value})} className="w-full p-2.5 rounded text-sm" />
              </div>
              <div>
                <label className="block font-black text-amber-300 mb-1">New Payment Date</label>
                <input type="date" required value={paymentForm.paymentDate} onChange={e => setPaymentForm({...paymentForm, paymentDate: e.target.value})} className="w-full p-2.5 rounded text-sm" />
              </div>
              <div>
                <label className="block font-black text-amber-300 mb-1">New Amount Paid (₦)</label>
                <input type="number" required value={paymentForm.amountPaid} onChange={e => setPaymentForm({...paymentForm, amountPaid: e.target.value})} className="w-full p-2.5 rounded text-sm" />
              </div>
              <div>
                <label className="block font-black text-amber-300 mb-1">New Paid Till Status (MMM,YYYY)</label>
                <input type="text" placeholder="MMM,YYYY" required value={paymentForm.paidTillStatus} onChange={e => setPaymentForm({...paymentForm, paidTillStatus: e.target.value})} className="w-full p-2.5 rounded text-sm" />
              </div>
              <div>
                <label className="block font-black text-amber-300 mb-1">Remarks / Note</label>
                <textarea rows={2} value={paymentForm.remarks} onChange={e => setPaymentForm({...paymentForm, remarks: e.target.value})} className="w-full p-2.5 rounded text-sm"></textarea>
              </div>
              <button type="submit" disabled={isSubmitting} className="w-full py-3.5 bg-amber-400 hover:bg-amber-500 disabled:bg-gray-600 text-black font-black text-sm uppercase rounded mt-2 shadow">
                {isSubmitting ? "Saving..." : "Save Profile & Record Payment"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}