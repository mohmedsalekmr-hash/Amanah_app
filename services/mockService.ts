import { User, Transaction, TransactionStatus } from '../types';

// Mock Data
const MOCK_USERS: User[] = [
  {
    id: 'u_cust_001',
    name: 'محمد ولد أحمد',
    phone: '22220101',
    role: 'customer',
    qr_code: 'AMANAH:u_cust_001',
    created_at: new Date().toISOString(),
  },
  {
    id: 'u_cust_002',
    name: 'فاطمة منت الشيخ',
    phone: '33330101',
    role: 'customer',
    qr_code: 'AMANAH:u_cust_002',
    created_at: new Date().toISOString(),
  },
  {
    id: 'u_shop_001',
    name: 'عبد الله التجاري',
    phone: '44440202',
    role: 'shop_owner',
    shop_name: 'بقالة البركة',
    monthly_limit: 10000,
    created_at: new Date().toISOString(),
  }
];

const MOCK_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx_001',
    customer_id: 'u_cust_001',
    customer_name: 'محمد ولد أحمد',
    shop_id: 'u_shop_001',
    shop_name: 'بقالة البركة',
    amount: 200,
    type: 'borrow',
    status: 'confirmed',
    requested_at: new Date(Date.now() - 86400000 * 2).toISOString(), // 2 days ago
    resolved_at: new Date(Date.now() - 86000000 * 2).toISOString(),
  },
  {
    id: 'tx_002',
    customer_id: 'u_cust_001',
    customer_name: 'محمد ولد أحمد',
    shop_id: 'u_shop_001',
    shop_name: 'بقالة البركة',
    amount: 500,
    type: 'borrow',
    status: 'confirmed',
    requested_at: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
    resolved_at: new Date(Date.now() - 86000000).toISOString(),
  },
  {
    id: 'tx_003',
    customer_id: 'u_cust_001',
    customer_name: 'محمد ولد أحمد',
    shop_id: 'u_shop_001',
    shop_name: 'بقالة البركة',
    amount: 100,
    type: 'payment',
    status: 'confirmed',
    requested_at: new Date(Date.now() - 43200000).toISOString(), // 12 hours ago
    resolved_at: new Date(Date.now() - 43000000).toISOString(),
  }
];

// Service Methods
export const api = {
  login: async (phone: string): Promise<User | undefined> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(MOCK_USERS.find(u => u.phone === phone));
      }, 800);
    });
  },

  register: async (name: string, phone: string, role: 'customer' | 'shop_owner', shopName?: string): Promise<User> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const newUser: User = {
          id: `u_${Math.random().toString(36).substr(2, 9)}`,
          name,
          phone,
          role,
          shop_name: shopName,
          qr_code: `AMANAH:${phone}`,
          created_at: new Date().toISOString(),
        };
        MOCK_USERS.push(newUser);
        resolve(newUser);
      }, 1000);
    });
  },

  fetchTransactions: async (userId: string, role: 'customer' | 'shop_owner'): Promise<Transaction[]> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const key = role === 'customer' ? 'customer_id' : 'shop_id';
        resolve(MOCK_TRANSACTIONS.filter(t => t[key] === userId).sort((a, b) => new Date(b.requested_at).getTime() - new Date(a.requested_at).getTime()));
      }, 500);
    });
  },

  createTransaction: async (shop: User, customerId: string, amount: number): Promise<Transaction> => {
    // Determine customer name from mock (in real app, would query DB)
    const customer = MOCK_USERS.find(u => u.id === customerId) || { name: 'زبون غير معروف' };
    
    const newTx: Transaction = {
      id: `tx_${Math.random().toString(36).substr(2, 9)}`,
      customer_id: customerId,
      customer_name: customer.name,
      shop_id: shop.id,
      shop_name: shop.shop_name || 'المتجر',
      amount,
      type: 'borrow',
      status: 'pending',
      requested_at: new Date().toISOString(),
    };
    MOCK_TRANSACTIONS.unshift(newTx);
    return newTx;
  },

  updateTransactionStatus: async (txId: string, status: TransactionStatus): Promise<void> => {
    const tx = MOCK_TRANSACTIONS.find(t => t.id === txId);
    if (tx) {
      tx.status = status;
      tx.resolved_at = new Date().toISOString();
    }
  },
  
  // Helper to find a user by their QR Code string
  getUserByQR: async (qrString: string): Promise<User | undefined> => {
     // Expected format AMANAH:u_cust_001 (using ID for simulation) or just ID
     const id = qrString.replace('AMANAH:', '');
     return MOCK_USERS.find(u => u.id === id || u.qr_code === qrString);
  }
};