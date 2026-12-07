"use client";
import { useState, useEffect } from "react";
import { refreshLocalCache } from "../lib/offline-db";

export default function ChairmanTab({ user }: { user: any }) {
  const [subTab, setSubTab] = useState("");
  const [summary, setSummary] = useState<any>(null);
  const [operators, setOperators] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [inflowLogs, setInflowLogs] = useState<any[]>([]);
  const [residents, setResidents] = useState<any[]>([]);
  const [exceptions, setExceptions] = useState<string[]>([]);
  const [donations, setDonations] = useState<any[]>([]);
  const [expenses, setExpenses] = useState<any[]>([]);
  
  const [donForm, setDonForm] = useState({ date: "", amount: "", details: "", giver: "" });
  const [expForm, setExpForm] = useState({ date: "", purpose: "", amount: "", receiver: "", account_number: "" });
  const [connForm, setConnForm] = useState({ residentId: "", amount: "" });
  
  const [toastMsg, setToastMsg] = useState("");
  const [toastType, setToastType] = useState<"success" | "error">("success");
  
  const [startDate, setStartDate] = useState(new Date(new Date().getFullYear(), 0, 1).toISOString().split("T")[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split("T")[0]);

  const [showAddOp, setShowAddOp] = useState(false);
  const [newOp, setNewOp] = useState({ name: "", role: "OPERATOR", passkey: "", pin: "", email: "", avatarUrl: "" });
  const [isSubmittingOp, setIsSubmittingOp] = useState(false);

  const [showAddResident, setShowAddResident] = useState(false);
  const [isSubmittingResident, setIsSubmittingResident] = useState(false);
  const [newResForm, setNewResForm] = useState({
    line: "A", residentId: "", residentName: "", streetName: "",
    houseNumber: "", houseName: "", paymentDate: new Date().toISOString().split("T")[0],
    amountPaid: "", paidTillStatus: "", remarks: "", connectionFee: ""
  });

  const perms = user?.permissions || {};
  const isMaster = user.role === "CHAIRMAN" || user.role === "SUPER_ADMIN";
  const canDeleteRecords = user.passkey === "08027270404" || user.passkey === "08067071557";
  
  const canSeeControlSuite = isMaster || perms.control_suite?.r === true;
  
  const canSeeDashboard = isMaster || perms.dashboard_summary?.r === true;
  const canSeeFinancials = isMaster || perms.income_expenses?.r === true;
  const canSeeOperators = isMaster || perms.operators?.r === true;
  const canSeePermissions = isMaster || perms.permissions_matrix?.r === true;
  const canSeeExceptions = isMaster || perms.exceptions?.r === true;
  const canSeeAudit = isMaster || perms.audit_logs?.r === true;
  const canSeeInflow = isMaster || perms.inflow_logs?.r === true;
  
  const canWriteOperators = isMaster || perms.operators?.w === true;
  const canWriteFinancials = isMaster || perms.income_expenses?.w === true;
  const canWriteExceptions = isMaster || perms.exceptions?.w === true;
  const canWritePermissions = isMaster || perms.permissions_matrix?.w === true;

  const showToast = (msg: string, type: "success" | "error" = "success") => {
    setToastMsg(msg);
    setToastType(type);
    setTimeout(() => setToastMsg(""), 20000);
  };

  useEffect(() => {
    if (canSeeDashboard) setSubTab("dashboard");
    else if (canSeeFinancials) setSubTab("financials");
    else if (canSeeOperators) setSubTab("operators");
    else if (canSeeExceptions) setSubTab("exceptions");
    else if (canSeeAudit) setSubTab("audit");
    else if (canSeeInflow) setSubTab("inflow");
  }, [canSeeDashboard, canSeeFinancials, canSeeOperators, canSeeExceptions, canSeeAudit, canSeeInflow]);

  const loadData = () => {
    if (subTab === "dashboard" && canSeeDashboard) {
      fetch("/api/chairman/summary?start=" + startDate + "&end=" + endDate).then(r => r.json()).then(d => { if(d.success) setSummary(d.summary); });
    }
    if ((subTab === "operators" || subTab === "permissions") && canSeeOperators) {
      fetch("/api/chairman/operators").then(r => r.json()).then(d => setOperators(d.operators || []));
    }
    if (subTab === "audit" && canSeeAudit) {
      fetch("/api/chairman/audit").then(r => r.json()).then(d => setAuditLogs(d.logs || []));
    }
    if (subTab === "inflow" && canSeeInflow) {
      fetch("/api/chairman/inflow").then(r => r.json()).then(d => setInflowLogs(d.logs || []));
    }
    if (subTab === "financials" && canSeeFinancials) {
      fetch("/api/residents").then(r => r.json()).then(d => setResidents(d.residents || []));
      fetch("/api/finance?type=donation").then(r => r.json()).then(d => setDonations(d.data || []));
      fetch("/api/finance?type=expense").then(r => r.json()).then(d => setExpenses(d.data || []));
    }
    if (subTab === "exceptions" && canSeeExceptions) {
      fetch("/api/exceptions").then(r => r.json()).then(d => setExceptions(d.exceptions || []));
      fetch("/api/residents").then(r => r.json()).then(d => setResidents(d.residents || []));
    }
  };

  useEffect(() => { loadData(); }, [subTab]);

  const saveDonation = async (e: any) => {
    e.preventDefault();
    if(!canWriteFinancials) return showToast("No write access.", "error");
    await fetch("/api/finance", { method: "POST", body: JSON.stringify({ ...donForm, type: "donation", logged_by: user.name }) });
    showToast("Donation saved!"); setDonForm({ date: "", amount: "", details: "", giver: "" }); loadData();
  };

  const saveExpense = async (e: any) => {
    e.preventDefault();
    if(!canWriteFinancials) return showToast("No write access.", "error");
    await fetch("/api/finance", { method: "POST", body: JSON.stringify({ ...expForm, type: "expense", logged_by: user.name }) });
    showToast("Expense saved!"); setExpForm({ date: "", purpose: "", amount: "", receiver: "", account_number: "" }); loadData();
  };

  const saveConnectionFee = async (e: any) => {
    e.preventDefault();
    if(!canWriteFinancials) return showToast("No write access.", "error");
    await fetch("/api/residents/payment", { method: "POST", body: JSON.stringify({ rowIndex: connForm.residentId, connectionFee: connForm.amount, operatorName: user.name, operatorRole: user.role }) });
    showToast("Connection Fee recorded!"); setConnForm({ residentId: "", amount: "" }); loadData();
  };

  const submitNewOperator = async (e: any) => {
    e.preventDefault();
    if(!canWriteOperators) return showToast("No write access.", "error");
    if (isSubmittingOp) return;
    setIsSubmittingOp(true);

    const defaultPerms = {
      resident_search: { r: true, w: false, p: false },
      arrears: { r: true, w: false, p: false },
      dashboard_summary: { r: false, w: false, p: false },
      income_expenses: { r: false, w: false, p: false },
      operators: { r: false, w: false, p: false },
      permissions_matrix: { r: false, w: false, p: false },
      exceptions: { r: false, w: false, p: false },
      audit_logs: { r: false, w: false, p: false },
      inflow_logs: { r: false, w: false, p: false },
      marquee_editor: { r: false, w: false, p: false },
      financial_settings: { r: false, w: false, p: false },
      public_debtors_control: { r: false, w: false, p: false },
      control_suite: { r: false, w: false, p: false },
      panel: { r: false, w: false, p: false },
      admin: { r: false, w: false, p: false }
    };
    const res = await fetch("/api/chairman/operators", { 
      method: "POST", 
      body: JSON.stringify({ ...newOp, permissions: defaultPerms }) 
    });
    const data = await res.json();
    if(data.success) {
      showToast("Operator added successfully!");
      setShowAddOp(false);
      setNewOp({ name: "", role: "OPERATOR", passkey: "", pin: "", email: "", avatarUrl: "" });
      loadData();
    } else {
      showToast(data.message, "error");
    }
    setIsSubmittingOp(false);
  };

  const toggleStatus = async (id: string, currentStatus: boolean, role: string) => {
    if(!canWriteOperators) return showToast("No write access.", "error");
    if (role === "CHAIRMAN" || role === "SUPER_ADMIN") return showToast("Security Warning: This account cannot be deactivated.", "error");
    await fetch("/api/chairman/operators", { method: "PATCH", body: JSON.stringify({ id, currentStatus }) });
    loadData();
  };

  const togglePermission = async (id: string, module: string, field: string, currentPermissions: any) => {
    if(!canWritePermissions) return showToast("No write access.", "error");
    const p = currentPermissions?.[module] || { r: false, w: false, p: false };
    const newPerms = { ...currentPermissions, [module]: { ...p, [field]: !p[field] } };
    await fetch("/api/chairman/operators", { method: "PATCH", body: JSON.stringify({ id, permissions: newPerms }) });
    loadData();
  };

  const toggleException = async (residentId: string) => {
    if(!canWriteExceptions) return showToast("No write access.", "error");
    const isExcepted = exceptions.includes(residentId);
    await fetch("/api/exceptions", { method: "POST", body: JSON.stringify({ residentId, isExcepted }) });
    if (isExcepted) setExceptions(exceptions.filter(id => id !== residentId));
    else setExceptions([...exceptions, residentId]);
  };

  const handleDelete = async (table: string, id: string) => {
    if (!canDeleteRecords) return showToast("Only Chairman or Developer can delete records.", "error");
    if (!confirm("Are you sure you want to permanently delete this record? This cannot be undone.")) return;
    const url = "/api/delete?table=" + table + "&id=" + id;
    const res = await fetch(url, { method: "DELETE" });
    const data = await res.json();
    if (data.success) {
      showToast(data.message);
      loadData();
    } else {
      showToast(data.message, "error");
    }
  };

  const submitNewResident = async (e: any) => {
    e.preventDefault();
    if (!canWriteFinancials) return showToast("No write access.", "error");
    if (isSubmittingResident) return;
    setIsSubmittingResident(true);
    
    const res = await fetch("/api/residents/add", {
      method: "POST",
      body: JSON.stringify({
        ...newResForm,
        operatorName: user.name,
        operatorRole: user.role
      })
    });
    const data = await res.json();
    
    if (data.success) {
      showToast("Resident added and Connection Fee recorded successfully!");
      setShowAddResident(false);
      setNewResForm({ line: "A", residentId: "", residentName: "", streetName: "", houseNumber: "", houseName: "", paymentDate: new Date().toISOString().split("T")[0], amountPaid: "", paidTillStatus: "", remarks: "", connectionFee: "" });
      loadData();
      refreshLocalCache();
    } else {
      showToast(data.message, "error");
    }
    setIsSubmittingResident(false);
  };

  return (
    <div className="space-y-4 relative">
      
      {toastMsg && (
        <div className={`fixed top-4 right-4 z-[100] p-4 rounded-lg shadow-2xl border-2 font-black text-sm animate-pulse ${
          toastType === 'success' ? 'bg-green-900 border-green-500 text-green-100' : 'bg-red-900 border-red-500 text-red-100'
        }`}>
          {toastMsg}
        </div>
      )}

      <div className="flex justify-between items-center border-b-2 border-red-600 pb-2">
        <div>
          {canSeeControlSuite && <h2 className="text-lg font-black text-red-500 uppercase tracking-widest">Control</h2>}
          {canSeeControlSuite && <p className="text-xs text-amber-200 font-extrabold">Suite</p>}
        </div>
        {canSeeOperators && canWriteOperators && (
          <button onClick={() => setShowAddOp(!showAddOp)} className="bg-green-600 hover:bg-green-700 text-white font-black text-xs px-4 py-2 rounded shadow uppercase">
            {showAddOp ? "Close Form" : "+ Add Operator"}
          </button>
        )}
      </div>

      {showAddOp && canWriteOperators && (
        <div className="bg-black border-2 border-green-500 p-4 rounded-lg mb-4">
          <h3 className="text-green-400 font-black mb-3 uppercase">New Operator Details</h3>
          <form onSubmit={submitNewOperator} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs">
            <input type="text" required placeholder="Full Name" value={newOp.name} onChange={e => setNewOp({...newOp, name: e.target.value})} className="p-2 rounded" />
            <input type="text" required placeholder="Role (e.g. FINSEC, TREASURER)" value={newOp.role} onChange={e => setNewOp({...newOp, role: e.target.value})} className="p-2 rounded" />
            <input type="text" required placeholder="Passkey (Phone)" value={newOp.passkey} onChange={e => setNewOp({...newOp, passkey: e.target.value})} className="p-2 rounded" />
            <input type="text" required placeholder="4-Digit PIN" value={newOp.pin} onChange={e => setNewOp({...newOp, pin: e.target.value})} className="p-2 rounded" maxLength={4} />
            <input type="email" placeholder="Email (optional)" value={newOp.email} onChange={e => setNewOp({...newOp, email: e.target.value})} className="p-2 rounded" />
            <input type="text" placeholder="Avatar Drive URL (optional)" value={newOp.avatarUrl} onChange={e => setNewOp({...newOp, avatarUrl: e.target.value})} className="p-2 rounded" />
            <button type="submit" disabled={isSubmittingOp} className="col-span-full bg-green-600 text-white p-2 rounded font-black uppercase disabled:opacity-50">
              {isSubmittingOp ? "Saving..." : "Save New Operator"}
            </button>
          </form>
        </div>
      )}

      <div className="flex flex-wrap gap-2 border-b border-gray-800 pb-2 text-xs font-black">
        {canSeeDashboard && (
          <button onClick={() => setSubTab("dashboard")} className={"px-3 py-2 rounded " + (subTab === "dashboard" ? "bg-red-900 text-white" : "bg-gray-900 text-amber-200")}>Dashboard Summary</button>
        )}
        {canSeeFinancials && (
          <button onClick={() => setSubTab("financials")} className={"px-3 py-2 rounded " + (subTab === "financials" ? "bg-red-900 text-white" : "bg-gray-900 text-amber-200")}>Income & Expenses</button>
        )}
        {canSeeOperators && (
          <button onClick={() => setSubTab("operators")} className={"px-3 py-2 rounded " + (subTab === "operators" ? "bg-red-900 text-white" : "bg-gray-900 text-amber-200")}>Operators</button>
        )}
        {canSeePermissions && (
          <button onClick={() => setSubTab("permissions")} className={"px-3 py-2 rounded " + (subTab === "permissions" ? "bg-red-900 text-white" : "bg-gray-900 text-amber-200")}>Permissions Matrix</button>
        )}
        {canSeeExceptions && (
          <button onClick={() => setSubTab("exceptions")} className={"px-3 py-2 rounded " + (subTab === "exceptions" ? "bg-red-900 text-white" : "bg-gray-900 text-amber-200")}>Exceptions</button>
        )}
        {canSeeAudit && (
          <button onClick={() => setSubTab("audit")} className={"px-3 py-2 rounded " + (subTab === "audit" ? "bg-red-900 text-white" : "bg-gray-900 text-amber-200")}>Audit Logs</button>
        )}
        {canSeeInflow && (
          <button onClick={() => setSubTab("inflow")} className={"px-3 py-2 rounded " + (subTab === "inflow" ? "bg-red-900 text-white" : "bg-gray-900 text-amber-200")}>Inflow Logs</button>
        )}
      </div>

      {subTab === "dashboard" && canSeeDashboard && summary && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
            <h3 className="font-black text-amber-300 text-lg">Financial Summary</h3>
            <div className="flex flex-wrap gap-2 items-center text-xs">
              <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="p-2 rounded text-black font-bold" />
              <span className="text-amber-300 font-bold">to</span>
              <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="p-2 rounded text-black font-bold" />
              <button onClick={loadData} className="bg-amber-500 hover:bg-amber-600 px-3 py-2 rounded text-black font-black uppercase">Apply</button>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <div className="bg-black border border-gray-700 p-3 rounded text-center">
              <p className="text-xs text-gray-400">Expected</p>
              <p className="text-lg font-black text-white">&#8358;{summary.totalExpected.toLocaleString()}</p>
            </div>
            <div className="bg-black border border-gray-700 p-3 rounded text-center">
              <p className="text-xs text-gray-400">Received</p>
              <p className="text-lg font-black text-green-400">&#8358;{summary.totalReceived.toLocaleString()}</p>
            </div>
            <div className="bg-black border border-gray-700 p-3 rounded text-center">
              <p className="text-xs text-gray-400">Donations</p>
              <p className="text-lg font-black text-blue-400">&#8358;{summary.totalDonations.toLocaleString()}</p>
            </div>
            <div className="bg-black border border-gray-700 p-3 rounded text-center">
              <p className="text-xs text-gray-400">Expenses</p>
              <p className="text-lg font-black text-red-400">&#8358;{summary.totalExpenses.toLocaleString()}</p>
            </div>
            <div className="bg-black border border-gray-700 p-3 rounded text-center">
              <p className="text-xs text-gray-400">Balance</p>
              <p className="text-lg font-black text-amber-300">&#8358;{summary.balance.toLocaleString()}</p>
            </div>
          </div>
        </div>
      )}

      {subTab === "exceptions" && canSeeExceptions && (
        <div className="space-y-4">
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
                      <input type="checkbox" checked={exceptions.includes(r.id)} onChange={() => toggleException(r.id)} disabled={!canWriteExceptions} className="w-4 h-4 text-amber-500 rounded disabled:opacity-50" />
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

      {subTab === "permissions" && canSeePermissions && (
        <div className="space-y-4">
          <h3 className="font-black text-amber-300 text-lg">Module Access Matrix (Read / Write / Print)</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse border border-gray-700">
              <thead>
                <tr className="bg-gray-900 text-amber-300 border-b-2 border-amber-400">
                  <th className="p-2 border border-gray-700 font-black min-w-[120px]">Module</th>
                  {operators.filter(o => !o.isChairmanAccount).map(op => (
                    <th key={op.rowIndex} className="p-2 border border-gray-700 text-center font-black min-w-[120px]">
                      <div className="truncate">{op.name}</div>
                      <div className="text-[10px] text-gray-400 font-normal">({op.role})</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  "resident_search", "arrears", "dashboard_summary", "income_expenses", 
                  "operators", "permissions_matrix", "exceptions", "audit_logs", 
                  "inflow_logs", "marquee_editor", "financial_settings", 
                  "public_debtors_control", "control_suite", "panel", "admin"
                ].map(module => (
                  <tr key={module} className="border-b border-gray-700 text-amber-100">
                    <td className="p-2 font-bold uppercase border border-gray-700 bg-black">{module.replace(/_/g, ' ')}</td>
                    {operators.filter(o => !o.isChairmanAccount).map(op => {
                      const p = op.permissions?.[module] || { r: false, w: false, p: false };
                      return (
                        <td key={op.rowIndex} className="p-2 border border-gray-700 text-center">
                          <div className="flex justify-center space-x-3">
                            <label className="flex flex-col items-center cursor-pointer">
                              <input type="checkbox" checked={p.r} onChange={() => togglePermission(op.rowIndex, module, 'r', op.permissions)} disabled={!canWritePermissions} className="w-3.5 h-3.5 mb-0.5 disabled:opacity-50" />
                              <span className="text-[10px] text-amber-300 font-black">R</span>
                            </label>
                            <label className="flex flex-col items-center cursor-pointer">
                              <input type="checkbox" checked={p.w} onChange={() => togglePermission(op.rowIndex, module, 'w', op.permissions)} disabled={!canWritePermissions} className="w-3.5 h-3.5 mb-0.5 disabled:opacity-50" />
                              <span className="text-[10px] text-amber-300 font-black">W</span>
                            </label>
                            <label className="flex flex-col items-center cursor-pointer">
                              <input type="checkbox" checked={p.p} onChange={() => togglePermission(op.rowIndex, module, 'p', op.permissions)} disabled={!canWritePermissions} className="w-3.5 h-3.5 mb-0.5 disabled:opacity-50" />
                              <span className="text-[10px] text-amber-300 font-black">P</span>
                            </label>
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {subTab === "operators" && canSeeOperators && (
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
                <button onClick={() => toggleStatus(op.rowIndex, op.isActive, op.role)} disabled={!canWriteOperators} className={"py-2 px-4 text-white font-black text-xs uppercase rounded shadow disabled:opacity-50 " + (op.isActive ? "bg-red-600" : "bg-green-600")}>
                  {op.isActive ? "Deactivate" : "Activate"}
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {subTab === "audit" && canSeeAudit && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead><tr className="bg-gray-900 text-amber-300"><th className="p-2 border">Timestamp</th><th className="p-2 border">House Code</th><th className="p-2 border">Name</th><th className="p-2 border">Amount</th><th className="p-2 border">Operator</th><th className="p-2 border">Action</th></tr></thead>
            <tbody>{auditLogs.map((l, i) => <tr key={i} className="border-b border-gray-800 text-amber-100"><td className="p-2">{new Date(l.timestamp).toLocaleString()}</td><td className="p-2 font-bold text-amber-300">{l.house_code}</td><td className="p-2">{l.resident_name}</td><td className="p-2 text-green-400 font-bold">&#8358;{l.amount_paid}</td><td className="p-2">{l.logging_operator}</td><td className="p-2">{canDeleteRecords && <button onClick={() => handleDelete("payment_audit_logs", l.id)} className="bg-red-600 text-white px-2 py-1 rounded text-xs">Delete</button>}</td></tr>)}</tbody>
          </table>
        </div>
      )}

      {subTab === "inflow" && canSeeInflow && (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead><tr className="bg-gray-900 text-amber-300"><th className="p-2 border">Timestamp</th><th className="p-2 border">Officer</th><th className="p-2 border">Resident</th><th className="p-2 border">Amount</th><th className="p-2 border">Paid Till</th><th className="p-2 border">Action</th></tr></thead>
            <tbody>{inflowLogs.map((l, i) => <tr key={i} className="border-b border-gray-800 text-amber-100"><td className="p-2">{new Date(l.timestamp).toLocaleString()}</td><td className="p-2">{l.officer_name}</td><td className="p-2 font-bold">{l.resident_name}</td><td className="p-2 text-green-400 font-bold">&#8358;{l.last_amount_paid}</td><td className="p-2">{l.paid_till}</td><td className="p-2">{canDeleteRecords && <button onClick={() => handleDelete("inflow_logs", l.id)} className="bg-red-600 text-white px-2 py-1 rounded text-xs">Delete</button>}</td></tr>)}</tbody>
          </table>
        </div>
      )}

      {subTab === "financials" && canSeeFinancials && (
        <div className="space-y-6">
          <div className="flex justify-between items-center border-b border-gray-700 pb-2 mb-4">
            <h3 className="font-black text-amber-300">Financial & Connection Actions</h3>
            {canWriteFinancials && (
              <button onClick={() => setShowAddResident(true)} className="bg-blue-600 hover:bg-blue-700 text-white font-black text-xs px-4 py-2 rounded shadow uppercase">
                + Add Resident (Connection Fee)
              </button>
            )}
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-black border border-gray-700 p-4 rounded">
              <h3 className="font-black text-green-400 mb-2">Record Donation</h3>
              <form onSubmit={saveDonation} className="space-y-2 text-xs">
                <input type="date" required value={donForm.date} onChange={e => setDonForm({...donForm, date: e.target.value})} className="w-full p-2 rounded" disabled={!canWriteFinancials} />
                <input type="number" required placeholder="Amount" value={donForm.amount} onChange={e => setDonForm({...donForm, amount: e.target.value})} className="w-full p-2 rounded" disabled={!canWriteFinancials} />
                <input type="text" required placeholder="Giver Name" value={donForm.giver} onChange={e => setDonForm({...donForm, giver: e.target.value})} className="w-full p-2 rounded" disabled={!canWriteFinancials} />
                <button type="submit" disabled={!canWriteFinancials} className="w-full bg-green-600 text-white p-2 rounded font-bold disabled:opacity-50">Save</button>
              </form>
            </div>
            <div className="bg-black border border-gray-700 p-4 rounded">
              <h3 className="font-black text-red-400 mb-2">Record Expense</h3>
              <form onSubmit={saveExpense} className="space-y-2 text-xs">
                <input type="date" required value={expForm.date} onChange={e => setExpForm({...expForm, date: e.target.value})} className="w-full p-2 rounded" disabled={!canWriteFinancials} />
                <input type="number" required placeholder="Amount" value={expForm.amount} onChange={e => setExpForm({...expForm, amount: e.target.value})} className="w-full p-2 rounded" disabled={!canWriteFinancials} />
                <input type="text" required placeholder="Purpose" value={expForm.purpose} onChange={e => setExpForm({...expForm, purpose: e.target.value})} className="w-full p-2 rounded" disabled={!canWriteFinancials} />
                <button type="submit" disabled={!canWriteFinancials} className="w-full bg-red-600 text-white p-2 rounded font-bold disabled:opacity-50">Save</button>
              </form>
            </div>
            <div className="bg-black border border-gray-700 p-4 rounded">
              <h3 className="font-black text-amber-400 mb-2">Connection Fee</h3>
              <form onSubmit={saveConnectionFee} className="space-y-2 text-xs">
                <select required value={connForm.residentId} onChange={e => setConnForm({...connForm, residentId: e.target.value})} className="w-full p-2 rounded" disabled={!canWriteFinancials}>
                  <option value="">Select Resident</option>
                  {residents.map(r => <option key={r.id} value={r.id}>{r.residentId} - {r.residentName}</option>)}
                </select>
                <input type="number" required placeholder="Amount" value={connForm.amount} onChange={e => setConnForm({...connForm, amount: e.target.value})} className="w-full p-2 rounded" disabled={!canWriteFinancials} />
                <button type="submit" disabled={!canWriteFinancials} className="w-full bg-amber-600 text-white p-2 rounded font-bold disabled:opacity-50">Save</button>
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
                    <span className="text-green-400 font-bold">&#8358;{d.amount}</span>
                    {canDeleteRecords && <button onClick={() => handleDelete("donations", d.id)} className="bg-red-600 text-white px-2 py-0.5 rounded text-[10px]">Del</button>}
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
                    <span className="text-red-400 font-bold">&#8358;{e.amount}</span>
                    {canDeleteRecords && <button onClick={() => handleDelete("expenses", e.id)} className="bg-red-600 text-white px-2 py-0.5 rounded text-[10px]">Del</button>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {showAddResident && (
        <div className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-3 overflow-y-auto">
          <div className="bg-gray-900 border-4 border-blue-400 rounded-xl p-5 max-w-md w-full space-y-4 my-8 shadow-2xl">
            <div className="flex justify-between items-center border-b-2 border-gray-800 pb-2">
              <h3 className="text-base font-black text-blue-300 uppercase">Add New Resident (Connection Fee)</h3>
              <button onClick={() => setShowAddResident(false)} className="text-blue-300 font-black text-2xl">&times;</button>
            </div>
            
            <form onSubmit={submitNewResident} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-black text-blue-300 mb-1">Line (A-H)</label>
                  <input type="text" required value={newResForm.line} onChange={e => setNewResForm({...newResForm, line: e.target.value})} className="w-full p-2 rounded" maxLength={1} />
                </div>
                <div>
                  <label className="block font-black text-blue-300 mb-1">Resident ID</label>
                  <input type="text" required value={newResForm.residentId} onChange={e => setNewResForm({...newResForm, residentId: e.target.value})} className="w-full p-2 rounded" placeholder="e.g. A34" />
                </div>
              </div>
              <div>
                <label className="block font-black text-blue-300 mb-1">Resident Name</label>
                <input type="text" required value={newResForm.residentName} onChange={e => setNewResForm({...newResForm, residentName: e.target.value})} className="w-full p-2 rounded" />
              </div>
              <div>
                <label className="block font-black text-blue-300 mb-1">Street Name</label>
                <input type="text" required value={newResForm.streetName} onChange={e => setNewResForm({...newResForm, streetName: e.target.value})} className="w-full p-2 rounded" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-black text-blue-300 mb-1">House Number</label>
                  <input type="text" value={newResForm.houseNumber} onChange={e => setNewResForm({...newResForm, houseNumber: e.target.value})} className="w-full p-2 rounded" placeholder="Optional" />
                </div>
                <div>
                  <label className="block font-black text-blue-300 mb-1">House Name</label>
                  <input type="text" value={newResForm.houseName} onChange={e => setNewResForm({...newResForm, houseName: e.target.value})} className="w-full p-2 rounded" placeholder="Optional" />
                </div>
              </div>
              
              <div className="p-2 bg-black border border-gray-700 rounded">
                <label className="block font-black text-green-400 mb-1">Connection Fee Paid (&#8358;)</label>
                <input type="number" required value={newResForm.connectionFee} onChange={e => setNewResForm({...newResForm, connectionFee: e.target.value})} className="w-full p-2 rounded" />
              </div>

              <div>
                <label className="block font-black text-amber-300 mb-1">First Payment Date</label>
                <input type="date" required value={newResForm.paymentDate} onChange={e => setNewResForm({...newResForm, paymentDate: e.target.value})} className="w-full p-2 rounded" />
              </div>
              <div>
                <label className="block font-black text-amber-300 mb-1">Amount Paid (&#8358;)</label>
                <input type="number" required value={newResForm.amountPaid} onChange={e => setNewResForm({...newResForm, amountPaid: e.target.value})} className="w-full p-2 rounded" />
              </div>
              <div>
                <label className="block font-black text-amber-300 mb-1">Paid Till (MMM,YYYY)</label>
                <input type="text" required placeholder="e.g. DEC,2026" value={newResForm.paidTillStatus} onChange={e => setNewResForm({...newResForm, paidTillStatus: e.target.value})} className="w-full p-2 rounded" />
              </div>
              <div>
                <label className="block font-black text-amber-300 mb-1">Remarks</label>
                <input type="text" value={newResForm.remarks} onChange={e => setNewResForm({...newResForm, remarks: e.target.value})} className="w-full p-2 rounded" />
              </div>

              <button type="submit" disabled={isSubmittingResident} className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 disabled:bg-gray-600 text-white font-black text-sm uppercase rounded mt-2 shadow">
                {isSubmittingResident ? "Saving..." : "Save & Add Resident"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}