import os

file_path = r"C:\ifesokan-vercel\app\lib\offline-db.ts"

content = """import Dexie, { Table } from 'dexie';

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

export async function syncOfflineQueue() {
  if (!navigator.onLine) return;
  
  const queue = await db.syncQueue.toArray();
  if (queue.length === 0) return;

  let successCount = 0;
  let failCount = 0;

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
        } else {
          failCount++;
        }
      }
    } catch (e) {
      console.error('Sync failed for item', item, e);
      failCount++;
    }
  }
  
  if (successCount > 0) {
    await refreshLocalCache();
    alert('RECOVERY SUCCESS: ' + successCount + ' offline payments were pushed to the server.');
  } else if (failCount > 0) {
    alert('RECOVERY WARNING: ' + failCount + ' records could not reach the server. Check network.');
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
    console.error('Failed to refresh cache', e);
  }
  return [];
}

if (typeof window !== 'undefined') {
  window.addEventListener('online', syncOfflineQueue);
  setTimeout(syncOfflineQueue, 1000);
}
"""

with open(file_path, "w", encoding="utf-8-sig") as f:
    f.write(content)

print("✅ offline-db.ts written perfectly via Python!")