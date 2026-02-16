import React, { useEffect, useState } from 'react';
import { Layout } from '../../components/Layout';
import { User, Transaction } from '../../types';
import { QrCode, History, LogOut, Check, X, Bell } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { api } from '../../services/mockService';

interface CustomerDashboardProps {
  user: User;
  onLogout: () => void;
}

export const CustomerDashboard: React.FC<CustomerDashboardProps> = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState<'qr' | 'history'>('qr');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [pendingRequest, setPendingRequest] = useState<Transaction | null>(null);
  const [totalDebt, setTotalDebt] = useState(0);

  const refreshData = async () => {
    const txs = await api.fetchTransactions(user.id, 'customer');
    setTransactions(txs);
    
    // Calculate confirmed debt
    const debt = txs
      .filter(t => t.status === 'confirmed' && t.type === 'borrow')
      .reduce((sum, t) => sum + t.amount, 0);
      
    // Subtract payments (simplified logic)
    const paid = txs
      .filter(t => t.status === 'confirmed' && t.type === 'payment')
      .reduce((sum, t) => sum + t.amount, 0);
      
    setTotalDebt(debt - paid);

    // Check for pending requests
    const pending = txs.find(t => t.status === 'pending');
    setPendingRequest(pending || null);
  };

  useEffect(() => {
    refreshData();
    // Simulate real-time updates
    const interval = setInterval(refreshData, 3000);
    return () => clearInterval(interval);
  }, [user.id]);

  const handleRequestAction = async (action: 'accept' | 'reject') => {
    if (!pendingRequest) return;
    
    const newStatus = action === 'accept' ? 'confirmed' : 'rejected';
    await api.updateTransactionStatus(pendingRequest.id, newStatus);
    setPendingRequest(null);
    refreshData();
  };

  return (
    <Layout>
      {/* Header */}
      <div className="bg-brand-600 p-6 pb-12 text-white shadow-lg">
        <div className="flex justify-between items-start mb-6">
          <div className="text-right">
            <h2 className="text-2xl font-bold">{user.name}</h2>
            <p className="text-brand-100 text-sm font-medium">حساب زبون</p>
          </div>
          <button onClick={onLogout} className="p-2 bg-brand-700/50 rounded-lg hover:bg-brand-700 transition-colors">
            <LogOut size={20} className="rtl:rotate-180" />
          </button>
        </div>
        
        <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/20 shadow-inner">
          <p className="text-brand-50 text-sm font-medium mb-1 opacity-90">إجمالي الديون المستحقة</p>
          <div className="flex items-baseline gap-2 text-right">
            <span className="text-4xl font-bold">{totalDebt.toLocaleString()}</span>
            <span className="text-sm font-medium opacity-80">أوقية (MRU)</span>
          </div>
        </div>
      </div>

      {/* Main Content Container with negative margin for overlap */}
      <div className="flex-1 bg-slate-50 -mt-6 rounded-t-3xl overflow-hidden flex flex-col shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
        
        {/* Pending Request Alert */}
        {pendingRequest && (
          <div className="m-4 p-4 bg-white rounded-xl shadow-lg border-r-4 border-brand-500 animate-in slide-in-from-top duration-300">
            <div className="flex items-start gap-3">
              <div className="p-2.5 bg-brand-50 text-brand-600 rounded-full mt-1 shrink-0">
                <Bell size={20} />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-slate-900 text-lg">طلب دين جديد</h3>
                <p className="text-slate-600 text-sm mt-1 leading-relaxed">
                  يطلب <span className="font-bold text-brand-700">{pendingRequest.shop_name}</span> تسجيل مبلغ <span className="font-bold text-slate-900">{pendingRequest.amount} MRU</span> على حسابك.
                </p>
                <div className="flex gap-3 mt-4">
                  <button 
                    onClick={() => handleRequestAction('reject')}
                    className="flex-1 py-2.5 px-4 rounded-lg border border-slate-200 text-slate-600 font-bold text-sm flex items-center justify-center gap-2 hover:bg-red-50 hover:text-red-600 hover:border-red-100 transition-colors"
                  >
                    <X size={18} /> رفض
                  </button>
                  <button 
                    onClick={() => handleRequestAction('accept')}
                    className="flex-1 py-2.5 px-4 rounded-lg bg-brand-600 text-white font-bold text-sm flex items-center justify-center gap-2 hover:bg-brand-700 shadow-md shadow-brand-500/20 transition-all active:scale-95"
                  >
                    <Check size={18} /> تأكيد
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex border-b border-slate-200 bg-white">
          <button
            onClick={() => setActiveTab('qr')}
            className={`flex-1 py-4 text-sm font-bold flex items-center justify-center gap-2 border-b-2 transition-colors ${
              activeTab === 'qr' ? 'border-brand-600 text-brand-600' : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            <QrCode size={18} /> رمز QR
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`flex-1 py-4 text-sm font-bold flex items-center justify-center gap-2 border-b-2 transition-colors ${
              activeTab === 'history' ? 'border-brand-600 text-brand-600' : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            <History size={18} /> السجل
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 p-6 overflow-y-auto no-scrollbar bg-slate-50/50">
          {activeTab === 'qr' ? (
            <div className="flex flex-col items-center justify-center h-full space-y-8 py-8">
              <div className="bg-white p-8 rounded-3xl shadow-lg border border-slate-100">
                 {/* QR Code Placeholder - In a real app use react-qr-code */}
                 <div className="w-64 h-64 bg-slate-900 rounded-2xl flex items-center justify-center relative overflow-hidden ring-4 ring-slate-50">
                    <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white to-transparent"></div>
                    <QrCode size={120} className="text-white relative z-10" strokeWidth={1.5} />
                    <p className="absolute bottom-4 text-slate-400 text-xs font-mono tracking-widest">{user.id}</p>
                 </div>
              </div>
              <div className="text-center max-w-xs space-y-2">
                <h3 className="font-bold text-slate-900">رمزك الشخصي</h3>
                <p className="text-slate-500 text-sm">
                  أظهر هذا الرمز للتاجر ليتمكن من تسجيل العمليات على حسابك
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {transactions.length === 0 ? (
                <div className="text-center py-16 text-slate-400">
                  <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <History size={32} className="opacity-50" />
                  </div>
                  <p className="font-medium">لا توجد معاملات سابقة</p>
                </div>
              ) : (
                transactions.map((tx) => (
                  <div key={tx.id} className="bg-white p-5 rounded-xl shadow-sm border border-slate-100 flex justify-between items-center hover:border-brand-100 transition-colors">
                    <div>
                      <p className="font-bold text-slate-800 text-lg mb-0.5">{tx.shop_name}</p>
                      <div className="flex items-center gap-2">
                         <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          tx.status === 'confirmed' ? 'bg-green-50 text-green-700 border-green-100' :
                          tx.status === 'pending' ? 'bg-yellow-50 text-yellow-700 border-yellow-100' :
                          'bg-red-50 text-red-700 border-red-100'
                        }`}>
                          {tx.status === 'confirmed' ? 'مؤكد' : tx.status === 'pending' ? 'قيد الانتظار' : 'مرفوض'}
                        </span>
                        <p className="text-xs text-slate-400">{new Date(tx.requested_at).toLocaleDateString('ar-MA')}</p>
                      </div>
                    </div>
                    <div className="text-left">
                      <p className={`font-bold text-xl ${tx.type === 'payment' ? 'text-green-600' : 'text-slate-900'}`} dir="ltr">
                        {tx.type === 'payment' ? '-' : '+'}{tx.amount}
                      </p>
                      <span className="text-xs text-slate-400 font-medium">MRU</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};