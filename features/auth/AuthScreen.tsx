import React, { useState } from 'react';
import { Layout } from '../../components/Layout';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { ShieldCheck, Store, User as UserIcon } from 'lucide-react';
import { api } from '../../services/mockService';
import { User, UserRole } from '../../types';

interface AuthScreenProps {
  onLogin: (user: User) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onLogin }) => {
  const [role, setRole] = useState<UserRole>('customer');
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [shopName, setShopName] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (!phone) {
      setError('رقم الهاتف مطلوب');
      return;
    }
    
    setLoading(true);
    setError('');

    try {
      if (isRegistering) {
        if (!name) throw new Error('الاسم الكامل مطلوب');
        if (role === 'shop_owner' && !shopName) throw new Error('اسم المتجر مطلوب');
        
        const newUser = await api.register(name, phone, role, shopName);
        onLogin(newUser);
      } else {
        const user = await api.login(phone);
        if (user) {
          onLogin(user);
        } else {
          setError('المستخدم غير موجود. الرجاء إنشاء حساب جديد.');
        }
      }
    } catch (err: any) {
      setError(err.message || 'حدث خطأ غير متوقع');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout className="bg-brand-50">
      <div className="flex-1 flex flex-col justify-center px-6 py-12">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-brand-100 text-brand-600 mb-6 ring-4 ring-white shadow-lg">
            <ShieldCheck size={40} strokeWidth={2} />
          </div>
          <h1 className="text-4xl font-bold text-brand-900 mb-2">أمانة</h1>
          <p className="text-brand-700 text-lg">نظام الثقة الرقمي للمعاملات الآجلة</p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-xl shadow-brand-900/5 border border-brand-100 space-y-6">
          {/* Role Toggle */}
          <div className="flex bg-slate-50 p-1.5 rounded-xl border border-slate-100">
            <button
              onClick={() => setRole('customer')}
              className={`flex-1 py-3 text-sm font-bold rounded-lg flex items-center justify-center gap-2 transition-all ${
                role === 'customer' ? 'bg-white text-brand-600 shadow-sm ring-1 ring-slate-200' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <UserIcon size={18} /> زبون
            </button>
            <button
              onClick={() => setRole('shop_owner')}
              className={`flex-1 py-3 text-sm font-bold rounded-lg flex items-center justify-center gap-2 transition-all ${
                role === 'shop_owner' ? 'bg-white text-brand-600 shadow-sm ring-1 ring-slate-200' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <Store size={18} /> تاجر
            </button>
          </div>

          <div className="space-y-4">
            {isRegistering && (
              <Input 
                label="الاسم الكامل" 
                placeholder="مثال: محمد ولد أحمد" 
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            )}

            {isRegistering && role === 'shop_owner' && (
              <Input 
                label="اسم المتجر" 
                placeholder="مثال: بقالة البركة" 
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
              />
            )}

            <Input 
              label="رقم الهاتف" 
              placeholder="مثال: 22220101" 
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              error={error}
              dir="ltr"
              className="text-right"
            />
          </div>

          <Button fullWidth onClick={handleSubmit} isLoading={loading}>
            {isRegistering ? 'إنشاء حساب جديد' : 'تسجيل الدخول'}
          </Button>

          <div className="text-center pt-2">
            <button 
              onClick={() => {
                setIsRegistering(!isRegistering);
                setError('');
              }}
              className="text-sm text-brand-600 font-bold hover:text-brand-800 transition-colors"
            >
              {isRegistering ? 'لديك حساب بالفعل؟ تسجيل الدخول' : 'جديد في أمانة؟ أنشئ حساباً'}
            </button>
          </div>
        </div>
        
        <p className="text-center text-xs text-brand-900/40 mt-8 leading-relaxed">
          باستمرارك، أنت توافق على شروط الاستخدام وسياسة الخصوصية الخاصة بنظام أمانة للتعاملات المالية.
        </p>
      </div>
    </Layout>
  );
};