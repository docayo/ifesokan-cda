"use client";
import { useState, useEffect } from "react";
import SuperAdminTab from "./super_admin";
import ChairmanTab from "./chairman";
import SearchTab from "./search_tab";
import ArrearsTab from "./arrears_tab";

export default function Dashboard({ user, onLogout }: { user: any, onLogout: () => void }) {
  const [tab, setTab] = useState("search");
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);

  // Bulletproof permission getter
  const getPerm = (module: string, type: 'r' | 'w' | 'p') => {
    try {
      return user?.permissions?.[module]?.[type] === true;
    } catch (e) {
      return false;
    }
  };
  
  const canSearch = getPerm('resident_search', 'r');
  const canArrears = getPerm('arrears', 'r');
  const canPanel = getPerm('panel', 'r');
  const canAdmin = getPerm('admin', 'r');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("super") === "1" && canAdmin) setIsSuperAdmin(true);
    else setIsSuperAdmin(false);
  }, [canAdmin]);

  useEffect(() => {
    if (!canSearch && canArrears) setTab("arrears");
    if (!canSearch && !canArrears && canPanel) setTab("chairman");
    if (!canSearch && !canArrears && !canPanel && canAdmin) setTab("superadmin");
  }, [canSearch, canArrears, canPanel, canAdmin]);

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center bg-gray-900 p-2 rounded border border-amber-400">
        <span className="font-black text-amber-300">Welcome, {user.name} ({user.role})</span>
        <button onClick={onLogout} className="text-xs bg-red-600 px-3 py-1 rounded font-bold text-white">Logout</button>
      </div>
      
      <nav className="flex border-b-4 border-amber-400 bg-black rounded-t-lg overflow-x-auto text-xs font-black no-print">
        {canSearch && (
          <button onClick={() => setTab("search")} className={"flex-1 py-3 px-2 uppercase " + (tab === "search" ? "text-amber-300 bg-gray-900 border-b-4 border-amber-400" : "text-amber-100")}>Resident Search</button>
        )}
        {canArrears && (
          <button onClick={() => setTab("arrears")} className={"flex-1 py-3 px-2 uppercase " + (tab === "arrears" ? "text-amber-300 bg-gray-900 border-b-4 border-amber-400" : "text-amber-100")}>Arrears</button>
        )}
        {canPanel && (
          <button onClick={() => setTab("chairman")} className={"flex-1 py-3 px-2 uppercase text-red-400 " + (tab === "chairman" ? "bg-black border-b-4 border-red-500" : "")}>Panel</button>
        )}
        {isSuperAdmin && (
          <button onClick={() => setTab("superadmin")} className={"flex-1 py-3 px-2 uppercase text-purple-400 " + (tab === "superadmin" ? "bg-black border-b-4 border-purple-500" : "")}>Admin</button>
        )}
      </nav>

      <section id="content-area" className="bg-gray-900 border-4 border-gray-700 rounded-b-xl p-4 shadow-xl min-h-[50vh]">
        {tab === "search" && canSearch && <SearchTab user={user} />}
        {tab === "arrears" && canArrears && <ArrearsTab />}
        {tab === "chairman" && canPanel && <ChairmanTab user={user} />}
        {tab === "superadmin" && isSuperAdmin && <SuperAdminTab user={user} />}
      </section>
    </div>
  );
}