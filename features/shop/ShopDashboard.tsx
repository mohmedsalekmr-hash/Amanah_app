import React, { useState } from 'react';
import { Layout } from '../../components/Layout';
import { User, Transaction } from '../../types';
import { Scan, LogOut, ArrowLeft, User as UserIcon, X, CheckCircle } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { api } from '../../services/mockService';

interface ShopDashboardProps {
  user: User;
  onLogout: () => void;
}

export const ShopDashboard: React.FC<ShopDashboardProps> = ({ user, onLogout }) => {
  const [view, setView] = useState<'dashboard' | 'scanner' | 'amount'>('dashboard');
  const [scannedUser, setScannedUser] = useState<User | null>(null);
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [lastTxId, setLastTxId] = useState<string | null>(null);

  // Mock Scanning Function
  const handleScanSimulate = async () => {
    setLoading(true);
    // Simulate camera delay
    setTimeout(async () => {
      // Hardcoded fetch of the mock customer for demo purposes
      const customer = await api.getUserByQR('AMANAH:u_cust_001');
      if (customer) {
        setScannedUser(customer);
        setView('amount');
      }
      setLoading(false);
    }, 1500);
  };

  const handleSendRequest = async () => {
    if (!scannedUser || !amount) return;
    setLoading(true);
    
    try {
      const tx = await api.createTransaction(user, scannedUser.id, parseFloat(amount));
      setLastTxId(tx.id);
      setView('dashboard');
      setScannedUser(null);
      setAmount('');
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // Render Scanner View
  if (view === 'scanner') {
    return (
      <Layout className="bg-black">
        <div className="flex-1 flex flex-col relative h-full">
          <button 
            onClick={() => setView('dashboard')} 
            className="absolute top-6 right-6 z-20 p-3 bg-white/20 backdrop-blur-md text-white rounded-full hover:bg-white/30 transition-all"
          >
            <X size={24} />
          </button>
          
          <div className="flex-1 flex flex-col items-center justify-center p-6 space-y-10">
            <div className="relative w-72 h-72 border-2 border-brand-400 rounded-[2rem] flex items-center justify-center overflow-hidden shadow-[0_0_50px_rgba(14,165,233,0.3)]">
              <div className="absolute inset-0 bg-brand-500/10 animate-pulse"></div>
              {/* Corner markers */}
              <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-brand-500 rounded-tl-xl"></div>
              <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-brand-500 rounded-tr-xl"></div>
              <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-brand-500 rounded-bl-xl"></div>
              <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-brand-500 rounded-br-xl"></div>
              
              <div className="w-full h-0.5 bg-brand-400 absolute top-1/2 shadow-[0_0_20px_rgba(14,165,233,1)] animate-[pulse_2s_ease-in-out_infinite]"></div>
              <p className="text-white/70 text-sm font-medium absolute bottom-4 px-3 py-1 bg-black/40 rounded-full backdrop-blur-sm">ضع رمز QR في الإطار</p>
            </div>
            
            <div className="w-full max-w-xs space-y-4">
              <p className="text-white text-center font-medium opacity-90">جاري البحث عن زبون أمانة...</p>
              <Button 
                variant="primary" 
                fullWidth 
                onClick={handleScanSimulate} 
                isLoading={loading}
                className="bg-brand-600 hover:bg-brand-500 border-none font-bold text-lg h-14"
              >
                {loading ? 'جاري القراءة...' : 'محاكاة المسح الناجح'}
              </Button>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  // Render Amount Entry View
  if (view === 'amount' && scannedUser) {
    return (
      <Layout>
        <div className="flex-1 flex flex-col p-6 min-h-screen">
          <div className="flex items-center gap-4 mb-8 pt-2">
            <button onClick={() => { setView('dashboard'); setScannedUser(null); }} className="p-3 -mr-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-all">
              <X size={24} />
            </button>
            <span className="font-bold text-xl text-slate-800">طلب دين جديد</span>
          </div>

          <div className="bg-gradient-to-br from-brand-50 to-white p-6 rounded-3xl border border-brand-100 flex items-center gap-5 shadow-sm mb-10">
            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-brand-600 shadow-md ring-1 ring-brand-100">
              <UserIcon size={32} />
            </div>
            <div>
              <p className="text-sm text-brand-600 font-bold mb-0.5">الزبون</p>
              <h3 className="text-2xl font-bold text-slate-900">{scannedUser.name}</h3>
              <p className="text-sm text-slate-500 font-mono mt-1" dir="ltr">{scannedUser.phone}</p>
            </div>
          </div>

          <div className="space-y-8 flex-1">
            <div className="text-center">
              <label className="text-sm font-bold text-slate-500 block mb-4">أدخل المبلغ (أوقية)</label>
              <div className="relative max-w-xs mx-auto">
                <input
                  type="number"
                  autoFocus
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full text-5xl font-black p-4 text-center border-b-2 border-slate-200 focus:border-brand-600 outline-none bg-transparent text-slate-900 placeholder-slate-200 transition-all font-sans"
                  placeholder="0"
                  dir="ltr"
                />
                <span className="absolute top-1/2 -translate-y-1/2 -right-8 text-slate-400 font-bold text-xl">MRU</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 px-2">
              {[100, 200, 500, 1000, 2000, 5000].map((val) => (
                <button
                  key={val}
                  onClick={() => setAmount(val.toString())}
                  className="py-4 rounded-2xl bg-white border border-slate-200 text-slate-700 font-bold text-lg hover:border-brand-500 hover:text-brand-600 hover:shadow-md hover:-translate-y-0.5 transition-all shadow-sm"
                >
                  +{val}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-auto pt-6 pb-4">
            <Button 
              fullWidth 
              size="lg" 
              onClick={handleSendRequest}
              isLoading={loading}
              disabled={!amount || parseFloat(amount) <= 0}
              className="h-16 text-lg font-bold shadow-xl shadow-brand-500/20"
            >
              إرسال الطلب <ArrowLeft size={24} className="mr-2" />
            </Button>
          </div>
        </div>
      </Layout>
    );
  }

  // Dashboard View
  return (
    <Layout>
      <div className="bg-slate-900 p-6 pb-12 text-white shadow-lg">
        <div className="flex justify-between items-start mb-6">
          <div className="text-right">
            <h2 className="text-2xl font-bold">{user.shop_name}</h2>
            <p className="text-slate-400 text-sm font-medium">لوحة تحكم التاجر</p>
          </div>
          <button onClick={onLogout} className="p-2 bg-slate-800 rounded-lg hover:bg-slate-700 transition-colors border border-slate-700">
            <LogOut size={20} className="rtl:rotate-180" />
          </button>
        </div>
      </div>

      <div className="flex-1 bg-slate-50 -mt-6 rounded-t-3xl overflow-hidden flex flex-col p-6 shadow-[0_-4px_20px_rgba(0,0,0,0.1)]">
        
        {lastTxId && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-2xl flex items-center gap-4 text-green-800 animate-in fade-in slide-in-from-top shadow-sm">
            <div className="p-2 bg-green-100 rounded-full text-green-600">
                <CheckCircle size={24} />
            </div>
            <div className="flex-1 text-right">
              <p className="font-bold text-base">تم إرسال الطلب بنجاح!</p>
              <p className="text-xs opacity-80 mt-1">بانتظار موافقة الزبون.</p>
            </div>
            <button onClick={() => setLastTxId(null)} className="text-green-600 hover:bg-green-100 p-1 rounded-full"><X size={20} /></button>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4">
          <button 
            onClick={() => setView('scanner')}
            className="group relative overflow-hidden bg-brand-600 text-white p-8 rounded-3xl shadow-xl shadow-brand-500/30 flex flex-col items-center justify-center gap-5 transition-all hover:shadow-2xl hover:-translate-y-1 active:scale-95 active:shadow-sm"
          >
             <div className="absolute inset-0 bg-gradient-to-tr from-brand-700 to-brand-500"></div>
             {/* Decorative circles */}
             <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-10 -mt-10 blur-2xl"></div>
             <div className="absolute bottom-0 left-0 w-32 h-32 bg-black/10 rounded-full -ml-10 -mb-10 blur-2xl"></div>

             <div className="p-5 bg-white/20 rounded-2xl backdrop-blur-md ring-1 ring-white/30 shadow-lg relative z-10 group-hover:scale-110 transition-transform duration-300">
                <Scan size={40} strokeWidth={2} />
             </div>
             <div className="text-center relative z-10">
               <h3 className="font-bold text-2xl mb-1">مسح رمز الزبون</h3>
               <p className="text-brand-100 text-sm font-medium">ابدأ عملية دين جديدة</p>
             </div>
          </button>
        </div>

        <div className="mt-10">
          <h3 className="font-bold text-slate-800 mb-5 text-lg">النشاط الأخير</h3>
          <div className="bg-white rounded-2xl p-10 text-center border border-slate-100 shadow-sm flex flex-col items-center justify-center gap-3">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-300">
                <LogOut size={24} className="rotate-90" />
            </div>
            <p className="text-slate-400 font-medium">لا توجد معاملات مكتملة مؤخراً</p>
          </div>
        </div>
      </div>
    </Layout>
  );
};