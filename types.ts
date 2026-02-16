export type UserRole = 'customer' | 'shop_owner';

export interface User {
  id: string;
  name: string;
  phone: string;
  role: UserRole;
  qr_code?: string;
  created_at: string;
  // Shop specific
  shop_name?: string;
  monthly_limit?: number;
}

export type TransactionStatus = 'pending' | 'accepted' | 'rejected' | 'confirmed';
export type TransactionType = 'borrow' | 'payment';

export interface Transaction {
  id: string;
  customer_id: string;
  customer_name: string;
  shop_id: string;
  shop_name: string;
  amount: number;
  type: TransactionType;
  status: TransactionStatus;
  requested_at: string;
  resolved_at?: string;
}

export interface AppState {
  currentUser: User | null;
  transactions: Transaction[];
  notifications: Transaction[]; // Pending requests targeted at the user
}
