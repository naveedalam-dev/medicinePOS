import Dexie, { type Table } from 'dexie';

export interface QueuedSale {
  id?: number;
  saleData: any;
  status: 'pending' | 'syncing' | 'error';
  error_message?: string;
  created_at: number;
}

export interface HeldCart {
  id?: number;
  name: string;
  items: any[];
  saved_at: number;
}

export class PosOfflineDatabase extends Dexie {
  queuedSales!: Table<QueuedSale, number>;
  heldCarts!: Table<HeldCart, number>;

  constructor() {
    super('PosOfflineDB');
    this.version(1).stores({
      queuedSales: '++id, status, created_at',
      heldCarts: '++id, saved_at'
    });
  }
}

export const db = new PosOfflineDatabase();
