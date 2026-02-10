export type Role = "ADMIN" | "STOREKEEPER" | "EMPLOYEE";
export type EntryType = "INWARD" | "OUTWARD";

export interface User {
  _id: string;
  name: string;
  email: string;
  role: Role;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface InventoryItem {
  _id: string;
  itemName: string;
  category: string;
  quantity: number;
  unit: string;
  location: string;
  minStockLevel: number;
  description: string;
  isLowStock: boolean;
  lastUpdatedBy: { _id: string; name: string } | null;
  createdAt: string;
  updatedAt: string;
}

export interface StockEntry {
  _id: string;
  item: {
    _id: string;
    itemName: string;
    category: string;
    unit: string;
    location: string;
  };
  entryType: EntryType;
  quantity: number;
  remarks: string;
  performedBy: { _id: string; name: string };
  createdAt: string;
}

export interface AuditLog {
  _id: string;
  action: string;
  entity: string;
  entityId: string;
  performedBy: { _id: string; name: string; email: string; role: Role };
  details: Record<string, any>;
  createdAt: string;
}

export interface Summary {
  totalItems: number;
  lowStockItems: number;
  categoryBreakdown: { _id: string; count: number; totalQuantity: number }[];
  locationBreakdown: { _id: string; count: number; totalQuantity: number }[];
}
