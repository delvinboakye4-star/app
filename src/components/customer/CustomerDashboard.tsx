import React, { useState } from 'react';
import { useBank } from '../../context/BankContext';
import { PaymentMethod, Repayment } from '../../types';
import { formatCurrency, formatDate, getPaymentMethodName } from '../../utils/formatters';
import { calculateLoanSchedule } from '../../utils/loanCalculators';
import {
  Wallet,
  CreditCard,
  Clock,
  CheckCircle2,
  Receipt,
  Send,
  PlusCircle,
  Building2,
  Phone,
  ShieldCheck,
  ChevronRight,
  Printer,
  Calendar,
  AlertCircle,
  FileText,
  HelpCircle,
  Sparkles,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CustomerDashboardProps {
  onViewReceipt: (repayment: Repayment) => void;
}

export const CustomerDashboard: React.FC<CustomerDashboardProps> = ({ onViewReceipt }) => {
  const { activeCustomer, loans, repayments, products, recordRepayment, applyForLoan, currencySymbol } = useBank();

  const [activeTab, setActiveTab] = useState<'MY_LOANS' | 'HISTORY' | 'PAY_NOW' | 'APPLY_LOAN' | 'PROFILE'>('MY_LOANS');

  // Customer's loans
  const customerLoans = loans.filter(l => l.customerId === activeCustomer?.id);
  const activeLoan = customerLoans.find(l => l.status === 'ACTIVE');
  const customerRepayments = repayments.filter(r => r.customerId === activeCustomer?.id);

  // Pay Now State
  const [payAmount, setPayAmount] = useState<string>(activeLoan ? activeLoan.nextAmountDue.toString() : '500');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('MOBILE_MONEY_MTN');
  const [phoneRef, setPhoneRef] = useState<string>(activeCustomer?.phone || '');
  const [paySuccess, setPaySuccess] = useState<Repayment | null>(null);
  const [payError, setPayError] = useState<string>('');

  // Apply Loan State
  const [productCode, setProductCode] = useState<string>('TRADER_DAILY');
  const selectedProduct = products.find(p => p.code === productCode) || products[0];
  const [applyAmount, setApplyAmount] = useState<number>(5000);
  const [applyDuration, setApplyDuration] = useState<number>(6);
  const [applyFrequency, setApplyFrequency] = useState<'WEEKLY' | 'BI_WEEKLY' | 'MONTHLY'>('MONTHLY');
  const [applyPurpose, setApplyPurpose] = useState<string>('');
  const [applySuccessMsg, setApplySuccessMsg] = useState<boolean>(false);

  if (!activeCustomer) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-slate-300">
        <p className="font-bold text-lg mb-2">No active customer profile selected.</p>
        <p className="text-xs text-slate-400">Please select a customer from the top menu switcher to view customer portal details.</p>
      </div>
    );
  }

  // Calculate overall financial totals for this customer
  const totalOutstanding = customerLoans.reduce((acc, l) => acc + (l.status === 'ACTIVE' ? l.outstandingBalance : 0), 0);
  const totalRepaid = customerLoans.reduce((acc, l) => acc + l.totalPaid, 0);
  const totalBorrowed = customerLoans.reduce((acc, l) => acc + l.principalAmount, 0);

  // Handle Pay Online Submission
  const handleProcessOnlinePayment = (e: React.FormEvent) => {
    e.preventDefault();
    setPayError('');
    setPaySuccess(null);

    if (!activeLoan) {
      setPayError('You do not currently have an active loan facility with an outstanding balance.');
      return;
    }

    const numAmount = parseFloat(payAmount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setPayError('Please enter a valid payment amount.');
      return;
    }

    if (numAmount > activeLoan.outstandingBalance + 0.01) {
      setPayError(`Payment cannot exceed outstanding balance of ${formatCurrency(activeLoan.outstandingBalance, currencySymbol)}.`);
      return;
    }

    try {
      const repayment = recordRepayment({
        loanId: activeLoan.id,
        amount: numAmount,
        paymentMethod,
        transactionRef: `MOMO-${Math.floor(100000000 + Math.random() * 900000000)}`,
        notes: `Customer Self-Payment via ${getPaymentMethodName(paymentMethod)}`,
        recordedBy: 'Customer Portal (Verified)',
      });

      setPaySuccess(repayment);
    } catch (err: any) {
      setPayError(err.message || 'Payment processing failed.');
    }
  };

  // Handle Apply For Loan
  const handleApplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyPurpose.trim()) return;

    applyForLoan({
      customerId: activeCustomer.id,
      productType: selectedProduct.code,
      principalAmount: applyAmount,
      durationMonths: applyDuration,
      repaymentFrequency: applyFrequency,
      purpose: applyPurpose,
    });

    setApplySuccessMsg(true);
  };

  return (
    <div className="space-y-6 pb-12">

      {/* Customer Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-teal-950 to-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center space-x-2 text-emerald-400 mb-1">
              <Building2 className="w-4 h-4" />
              <span className="text-xs font-bold uppercase tracking-wider">Adrich Opportunity Micro Credit Union</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold font-serif tracking-tight text-white">
              Hello, {activeCustomer.fullName}
            </h2>
            <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-slate-300">
              <span className="bg-amber-400/10 text-amber-300 border border-amber-400/30 px-2.5 py-0.5 rounded font-mono font-bold">
                Account #: {activeCustomer.accountNumber}
              </span>
              <span className="text-slate-400">•</span>
              <span className="text-slate-300">{activeCustomer.occupation}</span>
            </div>
          </div>

          <div className="flex items-center space-x-3 bg-slate-950/80 p-3.5 rounded-xl border border-slate-800 text-xs">
            <div className="w-9 h-9 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
              <ShieldCheck className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <p className="font-semibold text-slate-200">Account Administrator</p>
              <p className="text-[11px] text-amber-400 font-bold">Mr. Boakye (MD)</p>
              <p className="text-[10px] text-slate-400">+233 32 208 9900</p>
            </div>
          </div>
        </div>
      </div>

      {/* Customer KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Outstanding Balance */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider block">
            Outstanding Loan Balance
          </span>
          <p className="text-2xl font-black font-mono text-amber-400 mt-2">
            {formatCurrency(totalOutstanding, currencySymbol)}
          </p>
          <div className="mt-2 text-[11px] text-slate-400 border-t border-slate-800 pt-2 flex justify-between">
            <span>Next Due Date:</span>
            <span className="text-slate-200 font-bold font-mono">{activeLoan ? formatDate(activeLoan.nextDueDate) : 'No due balance'}</span>
          </div>
        </div>

        {/* Total Repaid */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider block">
            Total Repaid to Date
          </span>
          <p className="text-2xl font-black font-mono text-emerald-400 mt-2">
            {formatCurrency(totalRepaid, currencySymbol)}
          </p>
          <div className="mt-2 text-[11px] text-slate-400 border-t border-slate-800 pt-2 flex justify-between">
            <span>Repayment Receipts:</span>
            <span className="text-emerald-400 font-bold">{customerRepayments.length} Issued</span>
          </div>
        </div>

        {/* Total Borrowed */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider block">
            Total Credit Borrowed
          </span>
          <p className="text-2xl font-black font-mono text-slate-200 mt-2">
            {formatCurrency(totalBorrowed, currencySymbol)}
          </p>
          <div className="mt-2 text-[11px] text-slate-400 border-t border-slate-800 pt-2 flex justify-between">
            <span>Active Facilities:</span>
            <span className="text-amber-400 font-bold">{customerLoans.filter(l => l.status === 'ACTIVE').length} Active</span>
          </div>
        </div>
      </div>

      {/* Customer Navigation Tabs */}
      <div className="flex border-b border-slate-800 overflow-x-auto space-x-1 scrollbar-none">
        {[
          { id: 'MY_LOANS', label: 'My Loans & Schedule', icon: CreditCard },
          { id: 'PAY_NOW', label: 'Make Repayment', icon: Send },
          { id: 'HISTORY', label: `Receipts & History (${customerRepayments.length})`, icon: Receipt },
          { id: 'APPLY_LOAN', label: 'Apply for New Loan', icon: PlusCircle },
          { id: 'PROFILE', label: 'My Account Info', icon: ShieldCheck },
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center space-x-2 py-3 px-4 text-xs font-bold whitespace-nowrap transition-all border-b-2 cursor-pointer ${
                isActive
                  ? 'border-amber-400 text-amber-300 bg-slate-900/60'
                  : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/30'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: MY LOANS & REPAYMENT SCHEDULE */}
      {activeTab === 'MY_LOANS' && (
        <div className="space-y-6">
          {customerLoans.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-slate-400">
              <p className="text-sm font-semibold">You currently have no active or historical loans.</p>
              <button
                onClick={() => setActiveTab('APPLY_LOAN')}
                className="mt-4 bg-amber-500 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs cursor-pointer"
              >
                Apply for Loan Facility Now
              </button>
            </div>
          ) : (
            customerLoans.map(loan => (
              <div key={loan.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
                  <div>
                    <div className="flex items-center space-x-2">
                      <h3 className="font-bold text-white text-base font-serif">{loan.productName}</h3>
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded uppercase ${
                        loan.status === 'ACTIVE'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                          : loan.status === 'COMPLETED'
                          ? 'bg-blue-500/10 text-blue-400 border border-blue-500/30'
                          : 'bg-amber-500/10 text-amber-300'
                      }`}>
                        {loan.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 font-mono mt-0.5">Facility Ref: {loan.loanNumber}</p>
                  </div>

                  {loan.status === 'ACTIVE' && (
                    <button
                      onClick={() => setActiveTab('PAY_NOW')}
                      className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs px-4 py-2 rounded-xl shadow-md flex items-center space-x-1.5 cursor-pointer self-start sm:self-auto"
                    >
                      <Wallet className="w-4 h-4 text-amber-300" />
                      <span>Make Repayment</span>
                    </button>
                  )}
                </div>

                {/* Progress Bar & Key Info */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-slate-950 p-4 rounded-xl border border-slate-800">
                  <div>
                    <span className="text-slate-500 block">Principal Amount</span>
                    <span className="font-bold text-slate-100 font-mono text-sm">{formatCurrency(loan.principalAmount, currencySymbol)}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Total Repaid</span>
                    <span className="font-bold text-emerald-400 font-mono text-sm">{formatCurrency(loan.totalPaid, currencySymbol)}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Remaining Balance</span>
                    <span className="font-extrabold text-amber-400 font-mono text-sm">{formatCurrency(loan.outstandingBalance, currencySymbol)}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Next Due Date</span>
                    <span className="font-bold text-slate-200 font-mono">{formatDate(loan.nextDueDate)}</span>
                  </div>
                </div>

                {/* Schedule Table */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                    Repayment Schedule Breakdown ({loan.schedule.length} Installments)
                  </h4>
                  <div className="overflow-x-auto rounded-xl border border-slate-800">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-950 text-slate-400 uppercase text-[10px]">
                        <tr>
                          <th className="p-2.5">Inst. #</th>
                          <th className="p-2.5">Due Date</th>
                          <th className="p-2.5 text-right">Amount Due</th>
                          <th className="p-2.5 text-right">Paid</th>
                          <th className="p-2.5 text-center">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800 text-slate-300">
                        {loan.schedule.map(item => (
                          <tr key={item.installmentNo} className="hover:bg-slate-800/40">
                            <td className="p-2.5 font-mono">#{item.installmentNo}</td>
                            <td className="p-2.5 font-mono">{formatDate(item.dueDate)}</td>
                            <td className="p-2.5 text-right font-mono font-bold text-slate-200">
                              {formatCurrency(item.amountDue, currencySymbol)}
                            </td>
                            <td className="p-2.5 text-right font-mono font-semibold text-emerald-400">
                              {formatCurrency(item.amountPaid, currencySymbol)}
                            </td>
                            <td className="p-2.5 text-center">
                              <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                                item.status === 'PAID'
                                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                                  : item.status === 'PARTIAL'
                                  ? 'bg-amber-500/10 text-amber-300 border border-amber-500/30'
                                  : 'bg-slate-800 text-slate-400'
                              }`}>
                                {item.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 2: MAKE REPAYMENT ONLINE */}
      {activeTab === 'PAY_NOW' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl max-w-xl mx-auto">
          <div className="border-b border-slate-800 pb-4 mb-6">
            <h3 className="text-lg font-bold text-white font-serif flex items-center space-x-2">
              <Send className="w-5 h-5 text-emerald-400" />
              <span>Make Repayment (Mobile Money / Bank Transfer)</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Pay directly from your Mobile Money wallet or bank account to Adrich Opportunity Micro Credit Union.
            </p>
          </div>

          {paySuccess ? (
            <div className="bg-emerald-950/80 border border-emerald-600 rounded-2xl p-6 text-center space-y-4">
              <div className="w-12 h-12 bg-emerald-500 text-slate-950 rounded-full flex items-center justify-center mx-auto font-bold">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h4 className="text-lg font-bold text-emerald-300">Repayment Received!</h4>
              <p className="text-xs text-slate-200">
                Your payment of <span className="font-bold text-amber-300 font-mono">{formatCurrency(paySuccess.amount, currencySymbol)}</span> has been processed and credited to loan #{paySuccess.loanNumber}.
              </p>
              <div className="pt-2 flex justify-center space-x-3">
                <button
                  onClick={() => onViewReceipt(paySuccess)}
                  className="bg-amber-500 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs flex items-center space-x-1.5 cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>View Official Receipt</span>
                </button>
                <button
                  onClick={() => setPaySuccess(null)}
                  className="bg-slate-800 text-slate-200 px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Make Another Payment
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleProcessOnlinePayment} className="space-y-4 text-xs">
              {payError && (
                <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 p-3 rounded-xl flex items-center space-x-2 text-xs">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                  <span>{payError}</span>
                </div>
              )}

              {activeLoan ? (
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                  <p className="text-slate-400">Paying for Facility: <span className="text-white font-bold">{activeLoan.productName} ({activeLoan.loanNumber})</span></p>
                  <p className="text-slate-400">Total Outstanding: <span className="text-amber-400 font-bold font-mono">{formatCurrency(activeLoan.outstandingBalance, currencySymbol)}</span></p>
                  <p className="text-slate-400">Next Scheduled Amount Due: <span className="text-emerald-400 font-bold font-mono">{formatCurrency(activeLoan.nextAmountDue, currencySymbol)}</span></p>
                </div>
              ) : (
                <div className="p-4 bg-amber-500/10 text-amber-300 border border-amber-500/30 rounded-xl text-xs">
                  You currently do not have an active loan. You can apply for a new facility below.
                </div>
              )}

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Repayment Amount ({currencySymbol}) *</label>
                <input
                  type="number"
                  step="0.01"
                  value={payAmount}
                  onChange={e => setPayAmount(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-emerald-300 font-mono font-bold text-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Select Payment Channel *</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'MOBILE_MONEY_MTN', label: 'MTN MoMo' },
                    { id: 'MOBILE_MONEY_TELECEL', label: 'Telecel Cash' },
                    { id: 'BANK_TRANSFER', label: 'Bank Direct Deposit' },
                    { id: 'CASH', label: 'OTC Branch Cash' },
                  ].map(m => (
                    <button
                      type="button"
                      key={m.id}
                      onClick={() => setPaymentMethod(m.id as PaymentMethod)}
                      className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all ${
                        paymentMethod === m.id
                          ? 'bg-emerald-600/20 border-emerald-500 text-emerald-300 font-bold'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Payer Mobile Money Phone Number</label>
                <input
                  type="text"
                  value={phoneRef}
                  onChange={e => setPhoneRef(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-slate-200 focus:ring-2 focus:ring-emerald-500 focus:outline-none font-mono"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={!activeLoan}
                className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold rounded-xl shadow-lg shadow-emerald-950/50 cursor-pointer active:scale-95 transition-all disabled:opacity-50"
              >
                Submit Payment & Issue Receipt
              </button>
            </form>
          )}
        </div>
      )}

      {/* TAB 3: REPAYMENT HISTORY */}
      {activeTab === 'HISTORY' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
          <h3 className="font-bold text-white text-base font-serif mb-4">My Payment Receipts Ledger</h3>

          {customerRepayments.length === 0 ? (
            <p className="text-xs text-slate-400 italic">No past repayment receipts recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] border-b border-slate-800">
                  <tr>
                    <th className="p-3">Receipt #</th>
                    <th className="p-3">Payment Date</th>
                    <th className="p-3">Channel</th>
                    <th className="p-3 text-right">Amount Paid</th>
                    <th className="p-3 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-slate-300">
                  {customerRepayments.map(rep => (
                    <tr key={rep.id} className="hover:bg-slate-800/40">
                      <td className="p-3 font-mono font-bold text-amber-300">{rep.receiptNumber}</td>
                      <td className="p-3">{formatDate(rep.paymentDate)}</td>
                      <td className="p-3">{getPaymentMethodName(rep.paymentMethod)}</td>
                      <td className="p-3 text-right font-mono font-bold text-emerald-400">
                        {formatCurrency(rep.amount, currencySymbol)}
                      </td>
                      <td className="p-3 text-center">
                        <button
                          onClick={() => onViewReceipt(rep)}
                          className="bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/40 px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-all"
                        >
                          Print Receipt
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: APPLY FOR LOAN */}
      {activeTab === 'APPLY_LOAN' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl max-w-2xl mx-auto">
          <div className="border-b border-slate-800 pb-4 mb-6">
            <h3 className="text-lg font-bold text-white font-serif flex items-center space-x-2">
              <PlusCircle className="w-5 h-5 text-amber-400" />
              <span>Apply for New Micro Credit Facility</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Submit a loan request directly to Mr. Boakye at Adrich Opportunity Micro Credit Union.
            </p>
          </div>

          {applySuccessMsg ? (
            <div className="bg-emerald-950/80 border border-emerald-600 rounded-2xl p-6 text-center space-y-4">
              <div className="w-12 h-12 bg-emerald-500 text-slate-950 rounded-full flex items-center justify-center mx-auto font-bold">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h4 className="text-lg font-bold text-emerald-300">Loan Request Submitted!</h4>
              <p className="text-xs text-slate-200">
                Your application for <span className="font-bold text-amber-300 font-mono">{formatCurrency(applyAmount, currencySymbol)}</span> has been routed to <span className="font-bold text-amber-400">Mr. Boakye</span> for review and disbursement approval.
              </p>
              <button
                onClick={() => {
                  setApplySuccessMsg(false);
                  setActiveTab('MY_LOANS');
                }}
                className="bg-amber-500 text-slate-950 font-bold px-5 py-2.5 rounded-xl text-xs cursor-pointer"
              >
                Go to My Loans Dashboard
              </button>
            </div>
          ) : (
            <form onSubmit={handleApplySubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Select Loan Product</label>
                <div className="grid grid-cols-2 gap-2">
                  {products.map(p => (
                    <button
                      type="button"
                      key={p.id}
                      onClick={() => {
                        setProductCode(p.code);
                        setApplyAmount(p.minAmount);
                      }}
                      className={`p-3 rounded-xl border text-left cursor-pointer transition-all ${
                        productCode === p.code
                          ? 'bg-amber-500/15 border-amber-500 text-amber-300 font-bold'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <p className="font-bold text-xs">{p.name}</p>
                      <p className="text-[10px] text-amber-400 font-mono mt-0.5">{p.defaultInterestRate}% Flat Rate</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Amount Needed ({currencySymbol}) *</label>
                  <input
                    type="number"
                    value={applyAmount}
                    onChange={e => setApplyAmount(Number(e.target.value))}
                    min={selectedProduct.minAmount}
                    max={selectedProduct.maxAmount}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-amber-300 font-mono font-bold text-base focus:ring-2 focus:ring-amber-500 focus:outline-none"
                    required
                  />
                  <span className="text-[10px] text-slate-500 mt-1 block">
                    Range: {formatCurrency(selectedProduct.minAmount, currencySymbol)} - {formatCurrency(selectedProduct.maxAmount, currencySymbol)}
                  </span>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Duration (Months) *</label>
                  <input
                    type="number"
                    value={applyDuration}
                    onChange={e => setApplyDuration(Number(e.target.value))}
                    min={selectedProduct.minDurationMonths}
                    max={selectedProduct.maxDurationMonths}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-200 font-mono text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Business Purpose / Stocking Plan *</label>
                <textarea
                  value={applyPurpose}
                  onChange={e => setApplyPurpose(e.target.value)}
                  rows={3}
                  placeholder="e.g. Stocking wholesale wax prints and sewing accessories for Kejetia shop"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-slate-200 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-slate-950 font-extrabold rounded-xl shadow-lg shadow-amber-950/40 cursor-pointer transition-all active:scale-95"
              >
                Submit Application to Mr. Boakye
              </button>
            </form>
          )}
        </div>
      )}

      {/* TAB 5: PROFILE */}
      {activeTab === 'PROFILE' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl max-w-xl mx-auto space-y-4 text-xs">
          <h3 className="font-bold text-white text-base font-serif border-b border-slate-800 pb-3">My Borrower Profile</h3>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <p className="text-sm font-bold text-white">{activeCustomer.fullName}</p>
            <p className="text-amber-400 font-mono font-semibold">Account #: {activeCustomer.accountNumber}</p>
            <p className="text-slate-300">Ghana Card: <span className="font-mono text-slate-200">{activeCustomer.idNumber}</span></p>
            <p className="text-slate-300">Phone: {activeCustomer.phone}</p>
            <p className="text-slate-300">Occupation: {activeCustomer.occupation}</p>
            <p className="text-slate-300">Address: {activeCustomer.address}</p>
            <p className="text-slate-300">Credit Health Score: <span className="text-emerald-400 font-bold">{activeCustomer.creditScore} / 900</span></p>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 text-slate-400">
            <p className="font-bold text-slate-200 text-xs flex items-center space-x-1.5">
              <Building2 className="w-4 h-4 text-amber-400" />
              <span>Adrich Opportunity Micro Credit Union Contact</span>
            </p>
            <p>Administrator: <span className="text-amber-400 font-semibold">Mr. Boakye</span></p>
            <p>Main Branch: Adum Commercial District, Kumasi, Ghana</p>
            <p>Customer Care Line: +233 32 208 9900</p>
          </div>
        </div>
      )}

    </div>
  );
};
