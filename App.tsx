import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AuthScreen } from './features/auth/AuthScreen';
import { CustomerDashboard } from './features/customer/CustomerDashboard';
import { ShopDashboard } from './features/shop/ShopDashboard';
import { User } from './types';

const App = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  if (!currentUser) {
    return <AuthScreen onLogin={handleLogin} />;
  }

  if (currentUser.role === 'customer') {
    return <CustomerDashboard user={currentUser} onLogout={handleLogout} />;
  }

  if (currentUser.role === 'shop_owner') {
    return <ShopDashboard user={currentUser} onLogout={handleLogout} />;
  }

  return <div>Unknown Role</div>;
};

export default App;
