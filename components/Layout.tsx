import React from 'react';

export const Layout: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => {
  return (
    <div className="min-h-screen bg-slate-100 flex justify-center">
      <div className={`w-full max-w-md bg-white min-h-screen shadow-2xl overflow-hidden flex flex-col relative ${className}`}>
        {children}
      </div>
    </div>
  );
};
