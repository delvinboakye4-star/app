import React, { useState } from 'react';
import { BankProvider, useBank } from './context/BankContext';
import { Header } from './components/common/Header';
import { ReceiptModal } from './components/common/ReceiptModal';
import { RecordRepaymentModal } from './components/admin/RecordRepaymentModal';
import { NewLoanModal } from './components/admin/NewLoanModal';
import { NewCustomerModal } from './components/admin/NewCustomerModal';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { CustomerDashboard } from './components/customer/CustomerDashboard';
import { Repayment } from './types';
import { Building2, ShieldCheck, HeartHandshake, PhoneCall } from 'lucide-react';

function AppContent() {
  const { session, currencySymbol } = useBank();

  // Modals state
  const [selectedReceipt, setSelectedReceipt] = useState<Repayment | null>(null);
  const [isRecordRepaymentOpen, setIsRecordRepaymentOpen] = useState<boolean>(false);
  const [preselectedLoanForRepayment, setPreselectedLoanForRepayment] = useState<string | undefined>(undefined);

  const [isNewLoanOpen, setIsNewLoanOpen] = useState<boolean>(false);
  const [preselectedCustomerForLoan, setPreselectedCustomerForLoan] = useState<string | undefined>(undefined);

  const [isNewCustomerOpen, setIsNewCustomerOpen] = useState<boolean>(false);

  const handleOpenRecordRepayment = (loanId?: string) => {
    setPreselectedLoanForRepayment(loanId);
    setIsRecordRepaymentOpen(true);
  };

  const handleOpenNewLoan = (customerId?: string) => {
    setPreselectedCustomerForLoan(customerId);
    setIsNewLoanOpen(true);
  };

  const handleRepaymentSuccess = (repayment: Repayment) => {
    // Open receipt modal immediately
    setSelectedReceipt(repayment);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-amber-500 selection:text-slate-950">
      
      {/* App Header */}
      <Header
        onOpenNewLoanModal={() => handleOpenNewLoan()}
        onOpenRecordRepayment={() => handleOpenRecordRepayment()}
      />

      {/* Main View Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        {session.role === 'ADMIN' ? (
          <AdminDashboard
            onOpenRecordRepayment={handleOpenRecordRepayment}
            onOpenNewLoan={handleOpenNewLoan}
            onOpenNewCustomer={() => setIsNewCustomerOpen(true)}
            onViewReceipt={rep => setSelectedReceipt(rep)}
          />
        ) : (
          <CustomerDashboard
            onViewReceipt={rep => setSelectedReceipt(rep)}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 py-8 text-slate-400 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-900 flex items-center justify-center text-amber-400 font-bold">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-slate-200 font-serif">Adrich Opportunity Micro Credit Union</p>
              <p className="text-[11px] text-slate-400">Head Office: Adum Commercial District, Kumasi, Ghana • Administrator: Mr. Boakye</p>
            </div>
          </div>

          <div className="flex items-center space-x-6 text-[11px]">
            <span className="flex items-center space-x-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Licensed Micro Credit Institution</span>
            </span>
            <span className="flex items-center space-x-1">
              <PhoneCall className="w-3.5 h-3.5 text-amber-400" />
              <span>Tel: +233 32 208 9900</span>
            </span>
          </div>
        </div>
      </footer>

      {/* Modals & Overlays */}
      <ReceiptModal
        repayment={selectedReceipt}
        onClose={() => setSelectedReceipt(null)}
        currencySymbol={currencySymbol}
      />

      <RecordRepaymentModal
        isOpen={isRecordRepaymentOpen}
        onClose={() => setIsRecordRepaymentOpen(false)}
        preselectedLoanId={preselectedLoanForRepayment}
        onSuccess={handleRepaymentSuccess}
      />

      <NewLoanModal
        isOpen={isNewLoanOpen}
        onClose={() => setIsNewLoanOpen(false)}
        preselectedCustomerId={preselectedCustomerForLoan}
      />

      <NewCustomerModal
        isOpen={isNewCustomerOpen}
        onClose={() => setIsNewCustomerOpen(false)}
      />

    </div>
  );
}

export default function App() {
  return (
    <BankProvider>
      <AppContent />
    </BankProvider>
  );
}
