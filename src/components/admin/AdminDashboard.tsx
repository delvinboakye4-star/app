import React, { useState } from 'react';
import { useBank } from '../../context/BankContext';
import { Customer, Loan, Repayment } from '../../types';
import { formatCurrency, formatDate, getPaymentMethodName, getProductName } from '../../utils/formatters';
import {
  Users,
  CreditCard,
  TrendingUp,
  Clock,
  CheckCircle2,
  XCircle,
  Search,
  Plus,
  Printer,
  Wallet,
  ShieldCheck,
  ChevronRight,
  Calculator,
  FileText,
  Building2,
  Calendar,
  AlertTriangle,
  Receipt,
  Eye,
  Sparkles,
  Trash2,
  UserX,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AdminDashboardProps {
  onOpenRecordRepayment: (loanId?: string) => void;
  onOpenNewLoan: (customerId?: string) => void;
  onOpenNewCustomer: () => void;
  onViewReceipt: (repayment: Repayment) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  onOpenRecordRepayment,
  onOpenNewLoan,
  onOpenNewCustomer,
  onViewReceipt,
}) => {
  const { customers, loans, repayments, products, approveLoan, rejectLoan, deleteCustomer, currencySymbol, session } = useBank();

  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'CUSTOMERS' | 'LOANS' | 'REPAYMENTS' | 'CALCULATOR'>('OVERVIEW');
  const [searchQuery, setSearchQuery] = useState('');
  const [loanStatusFilter, setLoanStatusFilter] = useState<string>('ALL');
  const [selectedLoanForSchedule, setSelectedLoanForSchedule] = useState<Loan | null>(null);
  const [selectedCustomerForView, setSelectedCustomerForView] = useState<Customer | null>(null);
  const [customerToDelete, setCustomerToDelete] = useState<Customer | null>(null);

  // Amortization calculator state
  const [calcAmount, setCalcAmount] = useState<number>(20000);
  const [calcRate, setCalcRate] = useState<number>(15);
  const [calcMonths, setCalcMonths] = useState<number>(6);

  // Computed Portfolio Stats
  const totalDisbursed = loans.reduce((acc, l) => acc + (l.status !== 'REJECTED' ? l.principalAmount : 0), 0);
  const totalCollected = repayments.reduce((acc, r) => acc + r.amount, 0);
  const totalOutstanding = loans.reduce((acc, l) => acc + (l.status === 'ACTIVE' ? l.outstandingBalance : 0), 0);
  const activeLoansCount = loans.filter(l => l.status === 'ACTIVE').length;
  const pendingApprovals = loans.filter(l => l.status === 'PENDING_APPROVAL');

  const collectionRate = totalDisbursed > 0 ? Math.min(100, Math.round((totalCollected / (totalCollected + totalOutstanding || 1)) * 100)) : 100;

  // Filtered Loans
  const filteredLoans = loans.filter(loan => {
    const matchesSearch =
      loan.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      loan.loanNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      loan.accountNumber.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (loanStatusFilter === 'ALL') return matchesSearch;
    return matchesSearch && loan.status === loanStatusFilter;
  });

  // Filtered Customers
  const filteredCustomers = customers.filter(c =>
    c.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.accountNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.phone.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.idNumber.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Filtered Repayments
  const filteredRepayments = repayments.filter(r =>
    r.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.receiptNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.loanNumber.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 pb-12">

      {/* Admin Title Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 translate-x-10 -translate-y-10 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center space-x-2 text-amber-400 mb-1">
              <ShieldCheck className="w-5 h-5" />
              <span className="text-xs font-bold uppercase tracking-wider">Executive Management Portal</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold font-serif tracking-tight text-white">
              Welcome, Mr. Boakye
            </h2>
            <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-2xl">
              Managing Director & Administrator — Adrich Opportunity Micro Credit Union Portfolio Dashboard
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={() => onOpenRecordRepayment()}
              className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-lg shadow-emerald-950/60 flex items-center space-x-2 cursor-pointer transition-all active:scale-95"
            >
              <Wallet className="w-4 h-4 text-amber-300" />
              <span>Record Repayment</span>
            </button>
            <button
              onClick={() => onOpenNewLoan()}
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs px-4 py-2.5 rounded-xl shadow-lg shadow-amber-950/40 flex items-center space-x-2 cursor-pointer transition-all active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Issue Loan Facility</span>
            </button>
            <button
              onClick={onOpenNewCustomer}
              className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs px-3.5 py-2.5 rounded-xl transition-all cursor-pointer flex items-center space-x-1.5"
            >
              <Users className="w-4 h-4 text-emerald-400" />
              <span>New Customer</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Disbursed */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Total Disbursed</span>
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
              <CreditCard className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-black font-mono text-white mt-2">
            {formatCurrency(totalDisbursed, currencySymbol)}
          </p>
          <div className="flex items-center justify-between mt-2 text-[11px] text-slate-400 border-t border-slate-800/80 pt-2">
            <span>Total Loans Issued</span>
            <span className="text-amber-400 font-bold">{loans.length} Loans</span>
          </div>
        </div>

        {/* Total Collected */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Total Collected</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-black font-mono text-emerald-400 mt-2">
            {formatCurrency(totalCollected, currencySymbol)}
          </p>
          <div className="flex items-center justify-between mt-2 text-[11px] text-slate-400 border-t border-slate-800/80 pt-2">
            <span>Collection Efficiency</span>
            <span className="text-emerald-400 font-bold">{collectionRate}% Rate</span>
          </div>
        </div>

        {/* Total Outstanding */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Active Portfolio</span>
            <div className="w-9 h-9 rounded-xl bg-teal-500/10 text-teal-400 flex items-center justify-center">
              <Wallet className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-black font-mono text-amber-300 mt-2">
            {formatCurrency(totalOutstanding, currencySymbol)}
          </p>
          <div className="flex items-center justify-between mt-2 text-[11px] text-slate-400 border-t border-slate-800/80 pt-2">
            <span>Active Borrowers</span>
            <span className="text-slate-200 font-bold">{activeLoansCount} Active</span>
          </div>
        </div>

        {/* Pending Approvals */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Mr. Boakye Queue</span>
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <p className="text-2xl font-black font-mono text-amber-400 mt-2">
            {pendingApprovals.length} Pending
          </p>
          <div className="flex items-center justify-between mt-2 text-[11px] text-slate-400 border-t border-slate-800/80 pt-2">
            <span>Action Required</span>
            <span className="text-amber-400 font-bold">Review Needed</span>
          </div>
        </div>
      </div>

      {/* Admin Navigation Tabs */}
      <div className="flex border-b border-slate-800 overflow-x-auto space-x-1 scrollbar-none">
        {[
          { id: 'OVERVIEW', label: 'Executive Overview', icon: Building2 },
          { id: 'LOANS', label: `Loan Facilities (${loans.length})`, icon: CreditCard },
          { id: 'CUSTOMERS', label: `Borrower Directory (${customers.length})`, icon: Users },
          { id: 'REPAYMENTS', label: `Repayments Ledger (${repayments.length})`, icon: Receipt },
          { id: 'CALCULATOR', label: 'Amortization Calculator', icon: Calculator },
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

      {/* TAB 1: EXECUTIVE OVERVIEW */}
      {activeTab === 'OVERVIEW' && (
        <div className="space-y-6">

          {/* Pending Approval Requests Section */}
          {pendingApprovals.length > 0 && (
            <div className="bg-slate-900 border border-amber-500/30 rounded-2xl p-6 shadow-xl">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-3 h-3 rounded-full bg-amber-400 animate-ping"></div>
                <h3 className="text-base font-bold text-white font-serif flex items-center space-x-2">
                  <span>Pending Loan Requests (Approval Required by Mr. Boakye)</span>
                  <span className="bg-amber-400 text-slate-950 text-xs px-2 py-0.5 rounded-full font-sans font-extrabold">
                    {pendingApprovals.length}
                  </span>
                </h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {pendingApprovals.map(loan => (
                  <div key={loan.id} className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between space-y-3">
                    <div>
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-bold text-slate-100 text-sm">{loan.customerName}</h4>
                          <p className="text-[11px] text-slate-400 font-mono">Acc: {loan.accountNumber}</p>
                        </div>
                        <span className="bg-amber-400/10 text-amber-300 border border-amber-400/30 text-[10px] font-bold px-2 py-0.5 rounded">
                          {loan.productName}
                        </span>
                      </div>

                      <div className="mt-3 grid grid-cols-2 gap-2 text-xs bg-slate-900 p-2.5 rounded-lg border border-slate-800">
                        <div>
                          <span className="text-slate-500 block text-[10px]">Requested Amount</span>
                          <span className="font-bold text-amber-400 font-mono text-sm">{formatCurrency(loan.principalAmount, currencySymbol)}</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[10px]">Term & Rate</span>
                          <span className="font-semibold text-slate-200">{loan.durationMonths} Months @ {loan.interestRate}%</span>
                        </div>
                      </div>

                      <div className="mt-2 text-[11px] text-slate-300">
                        <span className="text-slate-500">Purpose: </span>
                        <span>{loan.purpose}</span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 pt-2 border-t border-slate-800">
                      <button
                        onClick={() => approveLoan(loan.id, session.adminName || 'Mr. Boakye')}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 rounded-lg text-xs flex items-center justify-center space-x-1 cursor-pointer transition-all active:scale-95 shadow-md"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Approve Facility</span>
                      </button>
                      <button
                        onClick={() => rejectLoan(loan.id)}
                        className="px-3 bg-slate-800 hover:bg-rose-950 text-rose-300 border border-slate-700 hover:border-rose-800 font-semibold py-2 rounded-lg text-xs cursor-pointer transition-all"
                      >
                        <span>Reject</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Active Loans & Recent Repayment Feed */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* Active Loan Quick List */}
            <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-white text-base font-serif">Active Loan Portfolio Summary</h3>
                <button
                  onClick={() => setActiveTab('LOANS')}
                  className="text-xs text-amber-400 hover:underline flex items-center space-x-1 cursor-pointer"
                >
                  <span>View All Facilities</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                    <tr>
                      <th className="p-3">Borrower / Loan #</th>
                      <th className="p-3">Facility</th>
                      <th className="p-3 text-right">Principal</th>
                      <th className="p-3 text-right">Outstanding</th>
                      <th className="p-3">Next Due</th>
                      <th className="p-3 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 text-slate-300">
                    {loans.filter(l => l.status === 'ACTIVE').slice(0, 5).map(loan => (
                      <tr key={loan.id} className="hover:bg-slate-800/50 transition-colors">
                        <td className="p-3">
                          <p className="font-bold text-white">{loan.customerName}</p>
                          <p className="text-[10px] text-slate-400 font-mono">{loan.loanNumber}</p>
                        </td>
                        <td className="p-3">
                          <span className="text-[11px] font-medium text-slate-300">{loan.productName}</span>
                        </td>
                        <td className="p-3 text-right font-mono font-semibold">
                          {formatCurrency(loan.principalAmount, currencySymbol)}
                        </td>
                        <td className="p-3 text-right font-mono font-bold text-amber-300">
                          {formatCurrency(loan.outstandingBalance, currencySymbol)}
                        </td>
                        <td className="p-3 font-mono text-[11px] text-slate-300">
                          {formatDate(loan.nextDueDate)}
                        </td>
                        <td className="p-3 text-center">
                          <button
                            onClick={() => onOpenRecordRepayment(loan.id)}
                            className="bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-white border border-emerald-500/40 px-2.5 py-1 rounded-md text-[10px] font-bold cursor-pointer transition-all"
                          >
                            Pay
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Recent Repayments Live Feed */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-lg">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-white text-base font-serif">Recent Repayments</h3>
                <Receipt className="w-4 h-4 text-emerald-400" />
              </div>

              <div className="space-y-3">
                {repayments.slice(0, 5).map(rep => (
                  <div
                    key={rep.id}
                    onClick={() => onViewReceipt(rep)}
                    className="p-3 bg-slate-950/70 hover:bg-slate-800 border border-slate-800 rounded-xl transition-all cursor-pointer flex items-center justify-between"
                  >
                    <div>
                      <p className="font-bold text-slate-200 text-xs">{rep.customerName}</p>
                      <p className="text-[10px] text-slate-400 font-mono">{rep.receiptNumber} • {formatDate(rep.paymentDate)}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold font-mono text-emerald-400 text-xs">
                        +{formatCurrency(rep.amount, currencySymbol)}
                      </p>
                      <span className="text-[9px] text-slate-500 uppercase">{getPaymentMethodName(rep.paymentMethod)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>
      )}

      {/* TAB 2: LOAN FACILITIES */}
      {activeTab === 'LOANS' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-900 p-4 rounded-xl border border-slate-800">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search borrower or loan #..."
                className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-amber-500"
              />
            </div>

            <div className="flex items-center space-x-2 overflow-x-auto w-full sm:w-auto">
              {['ALL', 'ACTIVE', 'PENDING_APPROVAL', 'COMPLETED', 'REJECTED'].map(st => (
                <button
                  key={st}
                  onClick={() => setLoanStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                    loanStatusFilter === st
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                >
                  {st.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="p-3.5">Loan Ref / Borrower</th>
                    <th className="p-3.5">Product & Purpose</th>
                    <th className="p-3.5 text-right">Principal</th>
                    <th className="p-3.5 text-right">Total Payable</th>
                    <th className="p-3.5 text-right">Outstanding</th>
                    <th className="p-3.5 text-center">Status</th>
                    <th className="p-3.5 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-slate-300">
                  {filteredLoans.map(loan => (
                    <tr key={loan.id} className="hover:bg-slate-800/50 transition-colors">
                      <td className="p-3.5">
                        <p className="font-bold text-white text-xs">{loan.customerName}</p>
                        <p className="text-[10px] font-mono text-slate-400">{loan.loanNumber}</p>
                        <p className="text-[10px] text-slate-500">Acc: {loan.accountNumber}</p>
                      </td>
                      <td className="p-3.5 max-w-[200px]">
                        <p className="font-semibold text-amber-300">{loan.productName}</p>
                        <p className="text-[10px] text-slate-400 truncate">{loan.purpose}</p>
                      </td>
                      <td className="p-3.5 text-right font-mono font-bold text-slate-200">
                        {formatCurrency(loan.principalAmount, currencySymbol)}
                      </td>
                      <td className="p-3.5 text-right font-mono text-slate-300">
                        {formatCurrency(loan.totalPayable, currencySymbol)}
                      </td>
                      <td className="p-3.5 text-right font-mono font-extrabold text-amber-400">
                        {formatCurrency(loan.outstandingBalance, currencySymbol)}
                      </td>
                      <td className="p-3.5 text-center">
                        <span className={`inline-block text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase ${
                          loan.status === 'ACTIVE'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                            : loan.status === 'PENDING_APPROVAL'
                            ? 'bg-amber-500/10 text-amber-300 border border-amber-500/30'
                            : loan.status === 'COMPLETED'
                            ? 'bg-blue-500/10 text-blue-400 border border-blue-500/30'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                        }`}>
                          {loan.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="p-3.5 text-center">
                        <div className="flex items-center justify-center space-x-1.5">
                          <button
                            onClick={() => setSelectedLoanForSchedule(loan)}
                            className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-2.5 py-1 rounded border border-slate-700 text-[10px] font-semibold cursor-pointer"
                          >
                            Schedule
                          </button>
                          {loan.status === 'ACTIVE' && (
                            <button
                              onClick={() => onOpenRecordRepayment(loan.id)}
                              className="bg-emerald-600 hover:bg-emerald-500 text-white px-2.5 py-1 rounded text-[10px] font-bold cursor-pointer"
                            >
                              Repay
                            </button>
                          )}
                          {loan.status === 'PENDING_APPROVAL' && (
                            <button
                              onClick={() => approveLoan(loan.id, session.adminName || 'Mr. Boakye')}
                              className="bg-amber-500 hover:bg-amber-400 text-slate-950 px-2.5 py-1 rounded text-[10px] font-bold cursor-pointer"
                            >
                              Approve
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CUSTOMER DIRECTORY */}
      {activeTab === 'CUSTOMERS' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-slate-900 p-4 rounded-xl border border-slate-800">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Search customers by name, phone, account #..."
                className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-amber-500"
              />
            </div>
            <button
              onClick={onOpenNewCustomer}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4 py-2 rounded-xl flex items-center space-x-1.5 cursor-pointer shadow-md"
            >
              <Plus className="w-4 h-4" />
              <span>Register Customer</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCustomers.map(customer => {
              const custLoans = loans.filter(l => l.customerId === customer.id);
              const activeLoan = custLoans.find(l => l.status === 'ACTIVE');
              const completedLoans = custLoans.filter(l => l.status === 'COMPLETED');
              const isFullyRepaid = !activeLoan && custLoans.length > 0;

              return (
                <div key={customer.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-lg flex flex-col justify-between relative overflow-hidden">
                  {isFullyRepaid && (
                    <div className="absolute top-0 right-0 bg-emerald-500 text-slate-950 text-[9px] font-black uppercase px-3 py-0.5 rounded-bl-lg shadow-sm">
                      Fully Repaid
                    </div>
                  )}

                  <div>
                    <div className="flex justify-between items-start">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-700 text-white flex items-center justify-center font-bold text-base shadow-inner">
                          {customer.fullName.charAt(0)}
                        </div>
                        <div>
                          <h4 className="font-bold text-white text-sm">{customer.fullName}</h4>
                          <p className="text-[11px] text-amber-400 font-mono">Acc: {customer.accountNumber}</p>
                        </div>
                      </div>
                      <span className="bg-emerald-500/10 text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded border border-emerald-500/30">
                        Score: {customer.creditScore}
                      </span>
                    </div>

                    <div className="mt-4 space-y-1 text-xs text-slate-300">
                      <p><span className="text-slate-500">Business:</span> {customer.occupation}</p>
                      <p><span className="text-slate-500">Phone:</span> {customer.phone}</p>
                      <p><span className="text-slate-500">ID ({customer.idType}):</span> <span className="font-mono text-slate-200">{customer.idNumber}</span></p>
                      <p><span className="text-slate-500">Address:</span> {customer.address}</p>
                    </div>

                    <div className="mt-3 p-3 bg-slate-950 rounded-xl border border-slate-800/80 text-xs flex justify-between items-center">
                      <span>Loan Status:</span>
                      {activeLoan ? (
                        <span className="font-bold font-mono text-amber-400">
                          {formatCurrency(activeLoan.outstandingBalance, currencySymbol)} Active
                        </span>
                      ) : isFullyRepaid ? (
                        <span className="text-emerald-400 font-bold flex items-center space-x-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>All Paid ({completedLoans.length})</span>
                        </span>
                      ) : (
                        <span className="text-slate-500 italic">No Active Facility</span>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-800 flex items-center space-x-2">
                    <button
                      onClick={() => onOpenNewLoan(customer.id)}
                      className="flex-1 bg-amber-500/10 hover:bg-amber-500 text-amber-300 hover:text-slate-950 border border-amber-500/30 font-bold py-1.5 rounded-lg text-xs cursor-pointer transition-all"
                    >
                      Issue Facility
                    </button>
                    <button
                      onClick={() => setSelectedCustomerForView(customer)}
                      className="px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg py-1.5 cursor-pointer"
                    >
                      Profile
                    </button>
                    <button
                      onClick={() => setCustomerToDelete(customer)}
                      title="Delete customer record (Mr. Boakye option)"
                      className="px-2.5 bg-rose-500/10 hover:bg-rose-600 text-rose-400 hover:text-white border border-rose-500/30 rounded-lg py-1.5 text-xs font-semibold cursor-pointer transition-all flex items-center space-x-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Delete</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: REPAYMENTS LEDGER */}
      {activeTab === 'REPAYMENTS' && (
        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-4">
              <div>
                <h3 className="font-bold text-white text-base font-serif">Repayments Audit Ledger</h3>
                <p className="text-xs text-slate-400">All recorded repayments & payment receipts issued by Mr. Boakye</p>
              </div>

              <button
                onClick={() => onOpenRecordRepayment()}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-4 py-2 rounded-xl flex items-center space-x-1.5 cursor-pointer shadow-md"
              >
                <Wallet className="w-4 h-4 text-amber-300" />
                <span>+ Record Repayment</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                  <tr>
                    <th className="p-3.5">Receipt #</th>
                    <th className="p-3.5">Borrower</th>
                    <th className="p-3.5">Payment Method</th>
                    <th className="p-3.5 text-right">Amount Paid</th>
                    <th className="p-3.5 text-right">Principal / Interest</th>
                    <th className="p-3.5">Date & Officer</th>
                    <th className="p-3.5 text-center">Receipt</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-slate-300">
                  {filteredRepayments.map(rep => (
                    <tr key={rep.id} className="hover:bg-slate-800/50 transition-colors">
                      <td className="p-3.5 font-mono font-bold text-amber-300">{rep.receiptNumber}</td>
                      <td className="p-3.5">
                        <p className="font-bold text-white">{rep.customerName}</p>
                        <p className="text-[10px] font-mono text-slate-400">{rep.accountNumber}</p>
                      </td>
                      <td className="p-3.5">
                        <p className="font-semibold text-slate-200">{getPaymentMethodName(rep.paymentMethod)}</p>
                        <p className="text-[10px] font-mono text-slate-500">{rep.transactionRef}</p>
                      </td>
                      <td className="p-3.5 text-right font-mono font-extrabold text-emerald-400 text-sm">
                        {formatCurrency(rep.amount, currencySymbol)}
                      </td>
                      <td className="p-3.5 text-right font-mono text-[11px] text-slate-400">
                        {formatCurrency(rep.principalApplied, currencySymbol)} / {formatCurrency(rep.interestApplied, currencySymbol)}
                      </td>
                      <td className="p-3.5">
                        <p className="text-slate-300">{formatDate(rep.paymentDate)}</p>
                        <p className="text-[10px] text-amber-400">{rep.recordedBy || 'Mr. Boakye'}</p>
                      </td>
                      <td className="p-3.5 text-center">
                        <button
                          onClick={() => onViewReceipt(rep)}
                          className="bg-slate-800 hover:bg-emerald-900 text-emerald-300 border border-slate-700 hover:border-emerald-500 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all flex items-center justify-center space-x-1 mx-auto"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>View</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: AMORTIZATION CALCULATOR */}
      {activeTab === 'CALCULATOR' && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl max-w-4xl mx-auto">
          <div className="border-b border-slate-800 pb-4 mb-6">
            <h3 className="text-lg font-bold text-white font-serif flex items-center space-x-2">
              <Calculator className="w-5 h-5 text-amber-400" />
              <span>Micro Credit Amortization & Repayment Calculator</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Test loan amounts, interest rates, and term durations to compute weekly or monthly payment schedules.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div>
              <label className="block text-slate-300 font-semibold text-xs mb-1">
                Loan Amount ({currencySymbol})
              </label>
              <input
                type="number"
                value={calcAmount}
                onChange={e => setCalcAmount(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-amber-300 font-mono font-bold text-lg focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold text-xs mb-1">
                Interest Rate (% Flat Annual)
              </label>
              <input
                type="number"
                step="0.5"
                value={calcRate}
                onChange={e => setCalcRate(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-200 font-mono font-bold text-lg focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-semibold text-xs mb-1">
                Duration (Months)
              </label>
              <input
                type="number"
                value={calcMonths}
                onChange={e => setCalcMonths(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-slate-200 font-mono font-bold text-lg focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Computed Results Box */}
          {(() => {
            const interest = Math.round((calcAmount * (calcRate / 100) * (calcMonths / 12)) * 100) / 100;
            const total = calcAmount + interest;
            const monthly = Math.round((total / (calcMonths || 1)) * 100) / 100;
            const weekly = Math.round((total / (calcMonths * 4.33 || 1)) * 100) / 100;

            return (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-950 p-6 rounded-2xl border border-slate-800 text-center">
                <div className="p-3 border-r border-slate-800/80">
                  <span className="text-slate-500 text-xs uppercase font-semibold">Monthly Installment</span>
                  <p className="text-2xl font-black font-mono text-emerald-400 mt-1">{formatCurrency(monthly, currencySymbol)}</p>
                </div>
                <div className="p-3 border-r border-slate-800/80">
                  <span className="text-slate-500 text-xs uppercase font-semibold">Weekly Installment</span>
                  <p className="text-2xl font-black font-mono text-amber-300 mt-1">{formatCurrency(weekly, currencySymbol)}</p>
                </div>
                <div className="p-3">
                  <span className="text-slate-500 text-xs uppercase font-semibold">Total Payable</span>
                  <p className="text-2xl font-black font-mono text-white mt-1">{formatCurrency(total, currencySymbol)}</p>
                  <p className="text-[10px] text-amber-400 mt-1">Interest: {formatCurrency(interest, currencySymbol)}</p>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* REPAYMENT SCHEDULE MODAL / DRAWER */}
      <AnimatePresence>
        {selectedLoanForSchedule && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl max-w-3xl w-full text-slate-100 overflow-hidden my-8 p-6"
            >
              <div className="flex justify-between items-center pb-4 border-b border-slate-800 mb-4">
                <div>
                  <h3 className="font-bold text-lg text-white font-serif">Repayment Schedule & Amortization</h3>
                  <p className="text-xs text-amber-400 font-mono">
                    {selectedLoanForSchedule.customerName} — Loan #{selectedLoanForSchedule.loanNumber}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedLoanForSchedule(null)}
                  className="p-1 rounded bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
                >
                  Close
                </button>
              </div>

              <div className="grid grid-cols-3 gap-3 bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs mb-4">
                <div>
                  <span className="text-slate-500 block">Principal Amount</span>
                  <span className="font-bold text-slate-100">{formatCurrency(selectedLoanForSchedule.principalAmount, currencySymbol)}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Total Repaid</span>
                  <span className="font-bold text-emerald-400">{formatCurrency(selectedLoanForSchedule.totalPaid, currencySymbol)}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Outstanding Balance</span>
                  <span className="font-bold text-amber-400">{formatCurrency(selectedLoanForSchedule.outstandingBalance, currencySymbol)}</span>
                </div>
              </div>

              <div className="max-h-96 overflow-y-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider sticky top-0">
                    <tr>
                      <th className="p-2.5">Instalment #</th>
                      <th className="p-2.5">Due Date</th>
                      <th className="p-2.5 text-right">Amount Due</th>
                      <th className="p-2.5 text-right">Paid</th>
                      <th className="p-2.5 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 text-slate-300">
                    {selectedLoanForSchedule.schedule.map(item => (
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
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CUSTOMER PROFILE VIEW MODAL */}
      <AnimatePresence>
        {selectedCustomerForView && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl max-w-lg w-full text-slate-100 overflow-hidden p-6"
            >
              <div className="flex justify-between items-center pb-4 border-b border-slate-800 mb-4">
                <h3 className="font-bold text-lg text-white font-serif">Borrower Details & Account Summary</h3>
                <button
                  onClick={() => setSelectedCustomerForView(null)}
                  className="p-1 rounded bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
                >
                  Close
                </button>
              </div>

              <div className="space-y-4 text-xs">
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                  <p className="text-sm font-bold text-white">{selectedCustomerForView.fullName}</p>
                  <p className="text-amber-400 font-mono font-semibold">Account Number: {selectedCustomerForView.accountNumber}</p>
                  <p className="text-slate-300">Ghana Card / ID: {selectedCustomerForView.idNumber}</p>
                  <p className="text-slate-300">Phone: {selectedCustomerForView.phone}</p>
                  <p className="text-slate-300">Occupation: {selectedCustomerForView.occupation}</p>
                  <p className="text-slate-300">Address: {selectedCustomerForView.address}</p>
                </div>

                <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
                  <button
                    onClick={() => {
                      const cust = selectedCustomerForView;
                      setSelectedCustomerForView(null);
                      setCustomerToDelete(cust);
                    }}
                    className="bg-rose-500/10 hover:bg-rose-600 text-rose-400 hover:text-white border border-rose-500/30 font-bold px-3 py-2 rounded-xl text-xs cursor-pointer transition-all flex items-center space-x-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Customer</span>
                  </button>

                  <button
                    onClick={() => {
                      const custId = selectedCustomerForView.id;
                      setSelectedCustomerForView(null);
                      onOpenNewLoan(custId);
                    }}
                    className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs cursor-pointer shadow-md"
                  >
                    Issue New Loan Facility
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* DELETE CUSTOMER CONFIRMATION MODAL */}
      <AnimatePresence>
        {customerToDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl max-w-md w-full text-slate-100 overflow-hidden p-6"
            >
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-white font-serif">Confirm Customer Deletion</h3>
                  <p className="text-xs text-rose-300">Administrator Action (Mr. Boakye)</p>
                </div>
              </div>

              {(() => {
                const custLoans = loans.filter(l => l.customerId === customerToDelete.id);
                const activeLoans = custLoans.filter(l => l.status === 'ACTIVE');
                const completedLoans = custLoans.filter(l => l.status === 'COMPLETED');

                return (
                  <div className="space-y-4 text-xs">
                    <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1.5">
                      <p className="font-bold text-slate-100 text-sm">{customerToDelete.fullName}</p>
                      <p className="text-amber-400 font-mono">Account #: {customerToDelete.accountNumber}</p>
                      <p className="text-slate-400">Phone: {customerToDelete.phone}</p>
                      <div className="pt-2 border-t border-slate-800 flex justify-between text-[11px]">
                        <span className="text-slate-400">Active Facilities:</span>
                        <span className={activeLoans.length > 0 ? "font-bold text-amber-400" : "font-bold text-emerald-400"}>
                          {activeLoans.length} Active ({completedLoans.length} Completed)
                        </span>
                      </div>
                    </div>

                    {activeLoans.length > 0 && (
                      <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-300 text-[11px] space-y-1">
                        <p className="font-bold flex items-center space-x-1">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>Note: Customer has active loan facilities</span>
                        </p>
                        <p className="text-slate-300">
                          This borrower still has active outstanding balance. Deleting will remove their record from the customer directory.
                        </p>
                      </div>
                    )}

                    {activeLoans.length === 0 && (
                      <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-300 text-[11px] space-y-1">
                        <p className="font-bold flex items-center space-x-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Loan Fully Repaid & Cleared</span>
                        </p>
                        <p className="text-slate-300">
                          All loan obligations for this customer have been completely satisfied.
                        </p>
                      </div>
                    )}

                    <p className="text-slate-400 text-xs">
                      Are you sure you want to delete <span className="text-white font-bold">{customerToDelete.fullName}</span> from the Adrich Opportunity customer registry?
                    </p>

                    <div className="pt-3 border-t border-slate-800 flex items-center justify-end space-x-2">
                      <button
                        onClick={() => setCustomerToDelete(null)}
                        className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold cursor-pointer text-xs"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => {
                          deleteCustomer(customerToDelete.id);
                          setCustomerToDelete(null);
                        }}
                        className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold cursor-pointer text-xs flex items-center space-x-1 shadow-md"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Confirm & Delete</span>
                      </button>
                    </div>
                  </div>
                );
              })()}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
