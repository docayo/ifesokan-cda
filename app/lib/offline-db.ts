import Dexie, { Table } from 'dexie';

export interface Resident {
  id: string;
  line: string;
  residentId: string;
  residentName: string;
  streetName: string;
  houseNumber: string;
  houseName: string;
  lastPayDate: string;
  lastAmountPaid: string;
  paidTill: string;
  remarks: string;
  powerCodes?: string[];
}

export class IfesokanDB extends Dexie {
  residents!: Table<Resident>;
  syncQueue!: Table<any>;

  constructor() {
    super('IfesokanOfflineDB');
    this.version(1).stores({
      residents: 'id, line, residentId, streetName',
      syncQueue: '++id, actionType, payload, timestamp'
    });
  }
}

export const db = new IfesokanDB();

// This function will run on page load. It pushes queued payments to Supabase.
export async function syncOfflineQueue() {
  if (!navigator.onLine) return;
  
  const queue = await db.syncQueue.toArray();
  if (queue.length === 0) return;

  let successCount = 0;

  for (const item of queue) {
    try {
      if (item.actionType === 'PAYMENT') {
        const res = await fetch('/api/residents/payment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(item.payload)
        });
        if (res.ok) {
          await db.syncQueue.delete(item.id);
          successCount++;
        }
      }
    } catch (e) {
      console.error("Sync failed for item", item, e);
    }
  }
  
  // If we successfully pushed items, refresh the local cache
  if (successCount > 0) {
    await refreshLocalCache();
    alert(`Sync Complete: ${successCount} offline payments were pushed to the server.`);
  }
}

export async function refreshLocalCache() {
  if (!navigator.onLine) return;
  try {
    const res = await fetch('/api/residents');
    const data = await res.json();
    if (data.success) {
      await db.residents.clear();
      await db.residents.bulkPut(data.residents);
      return data.residents;
    }
  } catch (e) {
    console.error("Failed to refresh cache", e);
  }
  return [];
}

if (typeof window !== 'undefined') {
  window.addEventListener('online', syncOfflineQueue);
}