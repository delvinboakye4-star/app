import React, { useState, useEffect } from 'react';
import { useBank } from '../../context/BankContext';
import { Building2, User, ShieldCheck, RefreshCw, ChevronDown, LogOut, Wallet, Wifi, WifiOff } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const Header: React.FC<{ onOpenNewLoanModal: () => void; onOpenRecordRepayment: () => void }> = ({
  onOpenNewLoanModal,
  onOpenRecordRepayment,
}) => {
  const { session, setSession, customers, resetToInitialData, activeCustomer } = useBank();
  const [showSwitchMenu, setShowSwitchMenu] = useState(false);
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleSwitchToAdmin = () => {
    setSession({
      role: 'ADMIN',
      adminName: 'Mr. Boakye',
    });
    setShowSwitchMenu(false);
  };

  const handleSwitchToCustomer = (customerId: string) => {
    setSession({
      role: 'CUSTOMER',
      customerId,
    });
    setShowSwitchMenu(false);
  };

  return (
    <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-40 shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Bank Brand Identity */}
          <div className="flex items-center space-x-3 sm:space-x-4">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-tr from-emerald-600 via-teal-600 to-amber-500 p-0.5 shadow-md flex items-center justify-center">
              <div className="w-full h-full bg-slate-900 rounded-[10px] flex items-center justify-center">
                <Building2 className="w-6 h-6 text-amber-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="font-bold text-lg sm:text-xl tracking-tight text-white font-serif">
                  Adrich Opportunity
                </h1>
                <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full">
                  Micro Credit
                </span>
                {isOnline ? (
                  <span className="hidden lg:flex items-center space-x-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-semibold px-2 py-0.5 rounded-full" title="App functions offline using PWA and local storage">
                    <Wifi className="w-3 h-3 text-emerald-400" />
                    <span>Offline Ready</span>
                  </span>
                ) : (
                  <span className="flex items-center space-x-1 bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-bold px-2 py-0.5 rounded-full animate-pulse" title="Operating offline. All records saved locally.">
                    <WifiOff className="w-3 h-3 text-amber-400" />
                    <span>Offline Mode</span>
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 font-medium hidden sm:block">
                Micro Credit Union & Growth Financial Services
              </p>
            </div>
          </div>

          {/* User Session & Role Quick Switcher */}
          <div className="flex items-center space-x-3 sm:space-x-4">

            {/* Admin Quick Action Shortcuts */}
            {session.role === 'ADMIN' && (
              <div className="hidden md:flex items-center space-x-2">
                <button
                  onClick={onOpenRecordRepayment}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-3.5 py-2 rounded-lg transition-all flex items-center space-x-1.5 shadow-sm active:scale-95 cursor-pointer"
                >
                  <Wallet className="w-4 h-4" />
                  <span>Record Payment</span>
                </button>
                <button
                  onClick={onOpenNewLoanModal}
                  className="bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 text-xs font-semibold px-3.5 py-2 rounded-lg transition-all flex items-center space-x-1.5 cursor-pointer"
                >
                  <span>+ New Loan</span>
                </button>
              </div>
            )}

            {/* Profile Dropdown / Switcher Button */}
            <div className="relative">
              <button
                onClick={() => setShowSwitchMenu(!showSwitchMenu)}
                className="flex items-center space-x-2 bg-slate-800/90 hover:bg-slate-800 border border-slate-700/80 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl transition-all text-left cursor-pointer"
              >
                <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center font-bold text-xs">
                  {session.role === 'ADMIN' ? (
                    <ShieldCheck className="w-4 h-4 text-amber-400" />
                  ) : (
                    <User className="w-4 h-4 text-emerald-400" />
                  )}
                </div>
                <div className="hidden sm:block text-left">
                  <div className="text-xs font-semibold text-slate-200 flex items-center space-x-1">
                    <span>{session.role === 'ADMIN' ? 'Mr. Boakye' : activeCustomer?.fullName || 'Customer'}</span>
                    <span className="text-[10px] text-amber-400 bg-amber-400/10 px-1.5 py-0.2 rounded">
                      {session.role}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {session.role === 'ADMIN' ? 'Administrator / MD' : `Acc: ${activeCustomer?.accountNumber || ''}`}
                  </div>
                </div>
                <ChevronDown className="w-4 h-4 text-slate-400" />
              </button>

              {/* Dropdown menu */}
              <AnimatePresence>
                {showSwitchMenu && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.95 }}
                    className="absolute right-0 mt-2 w-72 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-50 overflow-hidden"
                  >
                    <div className="p-3 bg-slate-800/50 border-b border-slate-700/80">
                      <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                        Select Demo Portal View
                      </p>
                    </div>

                    <div className="p-2 space-y-1">
                      {/* Administrator Option */}
                      <button
                        onClick={handleSwitchToAdmin}
                        className={`w-full flex items-center justify-between p-2.5 rounded-lg text-left transition-colors cursor-pointer ${
                          session.role === 'ADMIN'
                            ? 'bg-amber-500/10 text-amber-300 border border-amber-500/30'
                            : 'hover:bg-slate-800 text-slate-200'
                        }`}
                      >
                        <div className="flex items-center space-x-2.5">
                          <div className="w-7 h-7 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center">
                            <ShieldCheck className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-xs font-bold">Mr. Boakye (Admin)</p>
                            <p className="text-[10px] text-slate-400">Managing Director & Loan Approver</p>
                          </div>
                        </div>
                        {session.role === 'ADMIN' && (
                          <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                        )}
                      </button>

                      <div className="px-2 py-1 text-[10px] font-semibold text-slate-500 uppercase tracking-wider pt-2">
                        Customer Portal Access
                      </div>

                      {customers.map(cust => (
                        <button
                          key={cust.id}
                          onClick={() => handleSwitchToCustomer(cust.id)}
                          className={`w-full flex items-center justify-between p-2 rounded-lg text-left transition-colors cursor-pointer ${
                            session.role === 'CUSTOMER' && session.customerId === cust.id
                              ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/30'
                              : 'hover:bg-slate-800 text-slate-300'
                          }`}
                        >
                          <div className="flex items-center space-x-2.5">
                            <div className="w-7 h-7 rounded-lg bg-slate-800 text-slate-300 flex items-center justify-center text-xs font-bold">
                              {cust.fullName.charAt(0)}
                            </div>
                            <div>
                              <p className="text-xs font-semibold">{cust.fullName}</p>
                              <p className="text-[10px] text-slate-400">{cust.occupation}</p>
                            </div>
                          </div>
                          {session.role === 'CUSTOMER' && session.customerId === cust.id && (
                            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                          )}
                        </button>
                      ))}
                    </div>

                    <div className="p-2 border-t border-slate-800 bg-slate-950/60 flex items-center justify-between">
                      <button
                        onClick={() => {
                          if (confirm('Reset all demo data (loans, repayments) back to initial default state?')) {
                            resetToInitialData();
                            setShowSwitchMenu(false);
                          }
                        }}
                        className="text-[11px] text-slate-400 hover:text-amber-400 flex items-center space-x-1 cursor-pointer"
                      >
                        <RefreshCw className="w-3 h-3" />
                        <span>Reset Data</span>
                      </button>
                      
                      <button
                        onClick={() => setShowSwitchMenu(false)}
                        className="text-[11px] text-slate-400 hover:text-white cursor-pointer flex items-center space-x-1"
                      >
                        <LogOut className="w-3 h-3" />
                        <span>Close</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

          </div>

        </div>
      </div>
    </header>
  );
};
