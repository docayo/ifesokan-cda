import os

file_path = r"C:\ifesokan-vercel\app\components\chairman.tsx"

content = """\"use client\";
import { useState, useEffect } from "react";

export default function ChairmanTab({ user }: { user: any }) {
  const [subTab, setSubTab] = useState("dashboard");
  const [summary, setSummary] = useState<any>(null);
  const [operators, setOperators] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [inflowLogs, setInflowLogs] = useState<any[]>([]);
  const [residents, setResidents] = useState<any[]>([]);
  const [donations, setDonations] = useState<any[]>([]);
  const [expenses, setExpenses] = useState<any[]>([]);
  
  const [donForm, setDonForm] = useState({ date: "", amount: "", details: "", giver: "" });
  const [expForm, setExpForm] = useState({ date: "", purpose: "", amount: "", receiver: "", account_number: "" });
  const [connForm, setConnForm] = useState({ residentId: "", amount: "" });
  const [msg, setMsg] = useState("");

  const loadData = () => {
    if (subTab === "dashboard") {
      fetch("/api/chairman/summary").then(r => r.json()).then(d => { if(d.success) setSummary(d.summary); });
    }
    if (subTab === "operators" || subTab === "permissions") {
      fetch("/api/chairman/operators").then(r => r.json()).then(d => setOperators(d.operators || []));
    }
    if (subTab === "audit") {
      fetch("/api/chairman/audit").then(r => r.json()).then(d => setAuditLogs(d.logs || []));
    }
    if (subTab === "inflow") {
      fetch("/api/chairman/inflow").then(r => r.json()).then(d => setInflowLogs(d.logs || []));
    }
    if (subTab === "financials") {
      fetch("/api/residents").then(r => r.json()).then(d => setResidents(d.residents || []));
      fetch("/api/finance?type=donation").then(r => r.json()).then(d => setDonations(d.data || []));
      fetch("/api/finance?type=expense").then(r => r.json()).then(d => setExpenses(d.data || []));
    }
  };

  useEffect(() => { loadData(); }, [subTab]);

  const saveDonation = async (e: any) => {
    e.preventDefault();
    await fetch("/api/finance", { method: "POST", body: JSON.stringify({ ...donForm, type: "donation", logged_by: user.name }) });
    setMsg("Donation saved!"); setDonForm({ date: "", amount: "", details: "", giver: "" }); loadData();
  };

  const saveExpense = async (e: any) => {
    e.preventDefault();
    await fetch("/api/finance", { method: "POST", body: JSON.stringify({ ...expForm, type: "expense", logged_by: user.name }) });
    setMsg("Expense saved!"); setExpForm({ date: "", purpose: "", amount: "", receiver: "", account_number: "" }); loadData();
  };

  const saveConnectionFee = async (e: any) => {
    e.preventDefault();
    await fetch("/api/residents/payment", { method: "POST", body: JSON.stringify({ rowIndex: connForm.residentId, connectionFee: connForm.amount, operatorName: user.name, operatorRole: user.role }) });
    setMsg("Connection Fee recorded!"); setConnForm({ residentId: "", amount: "" }); loadData();
  };

  const toggleStatus = async (id: string, currentStatus: boolean, role: string) => {
    if (role === "CHAIRMAN" || role === "SUPER_ADMIN") return alert("Security Warning: This account cannot be deactivated.");
    await fetch("/api/chairman/operators", { method: "PATCH", body: JSON.stringify({ id, currentStatus }) });
    loadData();
  };

  const togglePermission = async (id: string, module: string, field: string, currentPermissions: any) => {
    const p = currentPermissions?.[module] || { r: false, w: false, p: false };
    const newPerms = { ...currentPermissions, [module]: { ...p, [field]: !p[field] } };
    await fetch("/api/chairman/operators", { method: "PATCH", body: JSON.stringify({ id, permissions: newPerms }) });
    loadData();
  };

  const handleDelete = async (table: string, id: string) => {
    if (!confirm("Are you sure you want to permanently delete this record? This cannot be undone.")) return;
    const url = "/api/delete?table=" + table + "&id=" + id;
    const res = await fetch(url, { method: "DELETE" });
    const data = await res.json();
    if (data.success) {
      alert(data.message);
      loadData();
    } else {
      alert(data.message);
    }
  };

  return (
    <div className="space-y-4">
      {msg && <p className="text-green-400 font-bold bg-green-900/30 p-2 rounded">{msg}</p>}
      
      <div className="border-b-2 border-red-600 pb-2">
        <h2 className="text-lg font-black text-red-500 uppercase tracking-widest">Executive Audit & Control</h2>
        <p className="text-xs text-amber-200 font-extrabold">Chairman Exclusive Administrative Suite</p>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-gray-800 pb-2 text-xs font-black">
        <button onClick={() => setSubTab("dashboard")} className={"px-3 py-2 rounded " + (subTab === "dashboard" ? "bg-red-900 text-white" : "bg-gray-900 text-amber-200")}>Dashboard Summary</button>
        <button onClick={() => setSubTab("financials")} className={"px-3 py-2 rounded " + (subTab === "financials" ? "bg-red-900 text-white" : "bg-gray-900 text-amber-200")}>Income & Expenses</button>
        <button onClick={() => setSubTab("operators")} className={"px-3 py-2 rounded " + (subTab === "operators" ? "bg-red-900 text-white" : "bg-gray-900 text-amber-200")}>Operators</button>
        <button onClick={() => setSubTab("permissions")} className={"px-3 py-2 rounded " + (subTab === "permissions" ? "bg-red-900 text-white" : "bg-gray-900 text-amber-200")}>Permissions Matrix</button>
        <button onClick={() => setSubTab("audit")} className={"px-3 py-2 rounded " + (subTab === "audit" ? "bg-red-900 text-white" : "bg-gray-900 text-amber-200")}>Audit Logs</button>
        <button onClick={() => setSubTab("inflow")} className={"px-3 py-2 rounded " + (subTab === "inflow" ? "bg-red-900 text-white" : "bg-gray-900 text-amber-200")}>Inflow Logs</button>
      </div>

      {subTab === "dashboard" && summary && (
        <div className="space-y-4">
          <h3 className="font-black text-amber-300 text-lg">Yearly Financial Summary (Jan 1st - Present)</h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <div className="bg-black border border-gray-700 p-3 rounded text-center">
              <p className="text-xs text-gray-400">Expected</p>
              <p className="text-lg font-black text-white">₦{summary.totalExpected.toLocaleString()}</p>
            </div>
            <div className="bg-black border border-gray-700 p-3 rounded text-center">
              <p className="text-xs text-gray-400">Received</p>
              <p className="text-lg font-black text-green-400">₦{summary.totalReceived.toLocaleString()}</p>
            </div>
            <div className="bg-black border border-gray-700 p-3 rounded text-center">
              <p className="text-xs text-gray-400">Donations</p>
              <p className="text-lg font-black text-blue-400">₦{summary.totalDonations.toLocaleString()}</p>
            </div>
            <div className="bg-black border border-gray-700 p-3 rounded text-center">
              <p className="text-xs text-gray-400">Expenses</p>
              <p className="text-lg font-black text-red-400">₦{summary.totalExpenses.toLocaleString()}</p>
            </div>
            <div className="bg-black border border-gray-700 p-3 rounded text-center">
              <p className="text-xs text-gray-400">Balance</p>
              <p className="text-lg font-black text-amber-300">₦{summary.balance.toLocaleString()}</p>
            </div>
          </div>
        </div>
      )}

      {subTab === "permissions" && (
        <div className="space-y-4 overflow-x-auto">
          <h3 className="font-black text-amber-300 text-lg">Module Access Matrix (Read / Write / Print)</h3>
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-gray-900 text-amber-300 border-b-2 border-amber-400">
                <th className="p-2 border border-gray-700">Module</th>
                {operators.filter(o => !o.isChairmanAccount).map(op => (
                  <th key={op.rowIndex} className="p-2 border border-gray-700 text-center">{op.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {["search", "arrears", "financials", "audit", "inflow", "operators"].map(module => (
                <tr key={module} className="border-b border-gray-800 text-amber-100">
                  <td className="p-2 font-bold uppercase border border-gray-800 bg-black">{module}</td>
                  {operators.filter(o => !o.isChairmanAccount).map(op => {
                    const p = op.permissions?.[module] || { r: false, w: false, p: false };
                    return (
                      <td key={op.rowIndex} className="p-2 border border-gray-800 text-center space-x-2 whitespace-nowrap">
                        <label className="flex items-center space-x-1 justify-center cursor-pointer">
                          <input type="checkbox" checked={p.r} onChange={() => togglePermission(op.rowIndex, module, 'r', op.permissions)} />
                          <span className="text-[10px] text-amber-300">R</span>
                        </label>
                        <label className="flex items-center space-x-1 justify-center cursor-pointer">
                          <input type="checkbox" checked={p.w} onChange={() => togglePermission(op.rowIndex, module, 'w', op.permissions)} />
                          <span className="text-[10px] text-amber-300">W</span>
                        </label>
                        <label className="flex items-center space-x-1 justify-center cursor-pointer">
                          <input type="checkbox" checked={p.p} onChange={() => togglePermission(op.rowIndex, module, 'p', op.permissions)} />
                          <span className="text-[10px] text-amber-300">P</span>
                        </label>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {subTab === "operators" && (
        <div className="space-y-3">
          {operators.map(op => (
            <div key={op.rowIndex} className="bg-gray-900 border-2 border-gray-700 rounded-lg p-3 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 rounded-full border-2 border-amber-400 bg-amber-400 text-black flex items-center justify-center font-black text-lg overflow-hidden">
                  {op.avatarUrl ? <img src={op.avatarUrl} className="w-full h-full object-cover" /> : op.name.charAt(0)}
                </div>
                <div>
                  <div className="font-black text-amber-300 text-sm">{op.name} <span className="text-xs text-amber-100">({op.role})</span></div>
                  <div className="text-xs font-mono text-amber-100">Passkey: {op.passkey} | PIN: <span className="text-amber-300">{op.pin}</span></div>
                </div>
              </div>
              {(op.isChairmanAccount || op.role === "SUPER_ADMIN") ? (
                <span className="text-xs font-black text-red-400 uppercase border-2 border-red-500 px-3 py-1.5 rounded bg-black">Non-Deactivatable</span>
              ) : (
                <button onClick={() => toggleStatus(op.rowIndex, op.isActive, op.role)} className={"py-2 px-4 text-white font-black text-xs uppercase rounded shadow " + (op.isActive ? "bg-red-600" : "bg-green-600")}>
                  {op.isActive ? "Deactivate" : "Activate"}
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {subTab === "audit" && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead><tr className="bg-gray-900 text-amber-300"><th className="p-2 border">Timestamp</th><th className="p-2 border">House Code</th><th className="p-2 border">Name</th><th className="p-2 border">Amount</th><th className="p-2 border">Operator</th><th className="p-2 border">Action</th></tr></thead>
            <tbody>{auditLogs.map((l, i) => <tr key={i} className="border-b border-gray-800 text-amber-100"><td className="p-2">{new Date(l.timestamp).toLocaleString()}</td><td className="p-2 font-bold text-amber-300">{l.house_code}</td><td className="p-2">{l.resident_name}</td><td className="p-2 text-green-400 font-bold">₦{l.amount_paid}</td><td className="p-2">{l.logging_operator}</td><td className="p-2"><button onClick={() => handleDelete("payment_audit_logs", l.id)} className="bg-red-600 text-white px-2 py-1 rounded text-xs">Delete</button></td></tr>)}</tbody>
          </table>
        </div>
      )}

      {subTab === "inflow" && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead><tr className="bg-gray-900 text-amber-300"><th className="p-2 border">Timestamp</th><th className="p-2 border">Officer</th><th className="p-2 border">Resident</th><th className="p-2 border">Amount</th><th className="p-2 border">Paid Till</th><th className="p-2 border">Action</th></tr></thead>
            <tbody>{inflowLogs.map((l, i) => <tr key={i} className="border-b border-gray-800 text-amber-100"><td className="p-2">{new Date(l.timestamp).toLocaleString()}</td><td className="p-2">{l.officer_name}</td><td className="p-2 font-bold">{l.resident_name}</td><td className="p-2 text-green-400 font-bold">₦{l.last_amount_paid}</td><td className="p-2">{l.paid_till}</td><td className="p-2"><button onClick={() => handleDelete("inflow_logs", l.id)} className="bg-red-600 text-white px-2 py-1 rounded text-xs">Delete</button></td></tr>)}</tbody>
          </table>
        </div>
      )}

      {subTab === "financials" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-black border border-gray-700 p-4 rounded">
              <h3 className="font-black text-green-400 mb-2">Record Donation</h3>
              <form onSubmit={saveDonation} className="space-y-2 text-xs">
                <input type="date" required value={donForm.date} onChange={e => setDonForm({...donForm, date: e.target.value})} className="w-full p-2 rounded" />
                <input type="number" required placeholder="Amount" value={donForm.amount} onChange={e => setDonForm({...donForm, amount: e.target.value})} className="w-full p-2 rounded" />
                <input type="text" required placeholder="Giver Name" value={donForm.giver} onChange={e => setDonForm({...donForm, giver: e.target.value})} className="w-full p-2 rounded" />
                <button type="submit" className="w-full bg-green-600 text-white p-2 rounded font-bold">Save</button>
              </form>
            </div>
            <div className="bg-black border border-gray-700 p-4 rounded">
              <h3 className="font-black text-red-400 mb-2">Record Expense</h3>
              <form onSubmit={saveExpense} className="space-y-2 text-xs">
                <input type="date" required value={expForm.date} onChange={e => setExpForm({...expForm, date: e.target.value})} className="w-full p-2 rounded" />
                <input type="number" required placeholder="Amount" value={expForm.amount} onChange={e => setExpForm({...expForm, amount: e.target.value})} className="w-full p-2 rounded" />
                <input type="text" required placeholder="Purpose" value={expForm.purpose} onChange={e => setExpForm({...expForm, purpose: e.target.value})} className="w-full p-2 rounded" />
                <button type="submit" className="w-full bg-red-600 text-white p-2 rounded font-bold">Save</button>
              </form>
            </div>
            <div className="bg-black border border-gray-700 p-4 rounded">
              <h3 className="font-black text-amber-400 mb-2">Connection Fee</h3>
              <form onSubmit={saveConnectionFee} className="space-y-2 text-xs">
                <select required value={connForm.residentId} onChange={e => setConnForm({...connForm, residentId: e.target.value})} className="w-full p-2 rounded">
                  <option value="">Select Resident</option>
                  {residents.map(r => <option key={r.id} value={r.id}>{r.residentId} - {r.residentName}</option>)}
                </select>
                <input type="number" required placeholder="Amount" value={connForm.amount} onChange={e => setConnForm({...connForm, amount: e.target.value})} className="w-full p-2 rounded" />
                <button type="submit" className="w-full bg-amber-600 text-white p-2 rounded font-bold">Save</button>
              </form>
            </div>
          </div>

          <div className="bg-black border border-gray-700 p-4 rounded">
            <h3 className="font-black text-green-400 mb-2 border-b border-gray-700 pb-2">Recent Donations</h3>
            <div className="max-h-60 overflow-y-auto text-xs space-y-2">
              {donations.map((d, i) => (
                <div key={i} className="flex justify-between border-b border-gray-800 p-1">
                  <span>{d.date} - {d.giver} <span className="text-gray-500">({d.details})</span></span>
                  <div className="flex items-center space-x-2">
                    <span className="text-green-400 font-bold">₦{d.amount}</span>
                    <button onClick={() => handleDelete("donations", d.id)} className="bg-red-600 text-white px-2 py-0.5 rounded text-[10px]">Del</button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-black border border-gray-700 p-4 rounded">
            <h3 className="font-black text-red-400 mb-2 border-b border-gray-700 pb-2">Recent Expenses</h3>
            <div className="max-h-60 overflow-y-auto text-xs space-y-2">
              {expenses.map((e, i) => (
                <div key={i} className="flex justify-between border-b border-gray-800 p-1">
                  <span>{e.date} - {e.purpose} <span className="text-gray-500">({e.receiver})</span></span>
                  <div className="flex items-center space-x-2">
                    <span className="text-red-400 font-bold">₦{e.amount}</span>
                    <button onClick={() => handleDelete("expenses", e.id)} className="bg-red-600 text-white px-2 py-0.5 rounded text-[10px]">Del</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
"""

with open(file_path, "w", encoding="utf-8") as f:
    f.write(content)

print("✅ Chairman.tsx has been rewritten perfectly via Python!")