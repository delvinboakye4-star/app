import React, { useState } from 'react';
import { useBank } from '../../context/BankContext';
import { LoanProduct, ProductType, RepaymentFrequency } from '../../types';
import { formatCurrency } from '../../utils/formatters';
import { calculateLoanSchedule } from '../../utils/loanCalculators';
import { FilePlus, X, Check, Calculator, ShieldAlert } from 'lucide-react';
import { motion } from 'motion/react';

interface NewLoanModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedCustomerId?: string;
}

export const NewLoanModal: React.FC<NewLoanModalProps> = ({
  isOpen,
  onClose,
  preselectedCustomerId,
}) => {
  const { customers, products, applyForLoan, approveLoan, currencySymbol, session } = useBank();

  const [customerId, setCustomerId] = useState<string>(
    preselectedCustomerId || (customers[0]?.id || '')
  );

  const [productType, setProductType] = useState<ProductType>('SME_COMMERCIAL');
  const selectedProduct = products.find(p => p.code === productType) || products[0];

  const [principalAmount, setPrincipalAmount] = useState<number>(10000);
  const [durationMonths, setDurationMonths] = useState<number>(6);
  const [frequency, setFrequency] = useState<RepaymentFrequency>('MONTHLY');
  const [purpose, setPurpose] = useState<string>('');
  const [collateralNotes, setCollateralNotes] = useState<string>('');
  const [guarantorName, setGuarantorName] = useState<string>('');
  const [guarantorPhone, setGuarantorPhone] = useState<string>('');
  const [autoApprove, setAutoApprove] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  if (!isOpen) return null;

  // Live calculation preview
  const preview = calculateLoanSchedule(
    principalAmount || 0,
    selectedProduct.defaultInterestRate,
    durationMonths || 1,
    frequency,
    new Date().toISOString().split('T')[0]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!customerId) {
      setError('Please select a customer account.');
      return;
    }

    if (!purpose.trim()) {
      setError('Please describe the loan purpose.');
      return;
    }

    if (principalAmount < selectedProduct.minAmount || principalAmount > selectedProduct.maxAmount) {
      setError(`Amount for ${selectedProduct.name} must be between ${formatCurrency(selectedProduct.minAmount, currencySymbol)} and ${formatCurrency(selectedProduct.maxAmount, currencySymbol)}.`);
      return;
    }

    try {
      applyForLoan({
        customerId,
        productType,
        principalAmount,
        durationMonths,
        repaymentFrequency: frequency,
        purpose,
        collateralNotes,
        guarantorName,
        guarantorPhone,
      });

      // If Mr. Boakye auto-approves:
      if (autoApprove && session.role === 'ADMIN') {
        // We can approve the most recently created loan
        setTimeout(() => {
          // get last loan id
          const stateLoans = JSON.parse(localStorage.getItem('adrich_microcredit_data_v1_loans') || '[]');
          if (stateLoans.length > 0) {
            approveLoan(stateLoans[0].id, session.adminName || 'Mr. Boakye');
          }
        }, 100);
      }

      onClose();
    } catch (err: any) {
      setError(err.message || 'Error processing loan application.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl max-w-2xl w-full text-slate-100 overflow-hidden my-8"
      >
        {/* Header */}
        <div className="bg-slate-950 p-6 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center">
              <FilePlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-white font-serif">Issue / Facility New Loan</h3>
              <p className="text-xs text-slate-400">Adrich Opportunity Micro Credit Union</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 text-xs">

          {error && (
            <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 p-3 rounded-xl flex items-center space-x-2 text-xs">
              <ShieldAlert className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {/* Customer Selection */}
          <div>
            <label className="block text-slate-300 font-semibold mb-1.5">
              Select Borrower Account *
            </label>
            <select
              value={customerId}
              onChange={e => setCustomerId(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-slate-100 text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none"
              required
            >
              <option value="" disabled>-- Select Customer --</option>
              {customers.map(c => (
                <option key={c.id} value={c.id}>
                  {c.fullName} ({c.accountNumber}) - {c.occupation}
                </option>
              ))}
            </select>
          </div>

          {/* Product Cards */}
          <div>
            <label className="block text-slate-300 font-semibold mb-1.5">
              Select Micro Loan Facility Product
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {products.map(p => (
                <button
                  type="button"
                  key={p.id}
                  onClick={() => {
                    setProductType(p.code);
                    setPrincipalAmount(p.minAmount + Math.round((p.maxAmount - p.minAmount) * 0.3));
                  }}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    productType === p.code
                      ? 'bg-amber-500/15 border-amber-500 text-amber-300'
                      : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <p className="font-bold text-[11px] truncate">{p.name}</p>
                  <p className="text-[10px] text-amber-400 font-mono mt-0.5">{p.defaultInterestRate}% Rate</p>
                </button>
              ))}
            </div>
          </div>

          {/* Amount & Duration Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-slate-300 font-semibold mb-1.5">
                Principal Amount ({currencySymbol}) *
              </label>
              <input
                type="number"
                value={principalAmount}
                onChange={e => setPrincipalAmount(Number(e.target.value))}
                min={selectedProduct.minAmount}
                max={selectedProduct.maxAmount}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-amber-300 font-mono font-bold text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
                required
              />
              <span className="text-[10px] text-slate-400 mt-1 block">
                Limits: {formatCurrency(selectedProduct.minAmount, currencySymbol)} - {formatCurrency(selectedProduct.maxAmount, currencySymbol)}
              </span>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1.5">
                Tenure (Months) *
              </label>
              <input
                type="number"
                value={durationMonths}
                onChange={e => setDurationMonths(Number(e.target.value))}
                min={selectedProduct.minDurationMonths}
                max={selectedProduct.maxDurationMonths}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-slate-200 font-mono text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
                required
              />
              <span className="text-[10px] text-slate-400 mt-1 block">
                Range: {selectedProduct.minDurationMonths} - {selectedProduct.maxDurationMonths} mos
              </span>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1.5">
                Repayment Frequency *
              </label>
              <select
                value={frequency}
                onChange={e => setFrequency(e.target.value as RepaymentFrequency)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-slate-200 text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none"
              >
                <option value="WEEKLY">Weekly Installments</option>
                <option value="BI_WEEKLY">Bi-Weekly Installments</option>
                <option value="MONTHLY">Monthly Installments</option>
              </select>
            </div>
          </div>

          {/* Repayment Calculation Preview */}
          <div className="bg-slate-950 border border-amber-500/30 rounded-xl p-4 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Calculator className="w-5 h-5 text-amber-400" />
              <div>
                <p className="text-slate-400 text-[10px] uppercase font-semibold">Estimated Installment</p>
                <p className="text-base font-extrabold font-mono text-emerald-400">
                  {formatCurrency(preview.schedule[0]?.amountDue || 0, currencySymbol)} / {frequency.toLowerCase()}
                </p>
              </div>
            </div>
            <div className="text-right text-[11px]">
              <p className="text-slate-400">Total Interest ({selectedProduct.defaultInterestRate}%): <span className="text-amber-300 font-mono">{formatCurrency(preview.totalInterest, currencySymbol)}</span></p>
              <p className="text-slate-400">Total Payable: <span className="text-white font-mono font-bold">{formatCurrency(preview.totalPayable, currencySymbol)}</span></p>
            </div>
          </div>

          {/* Purpose & Collateral */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-300 font-semibold mb-1.5">Loan Purpose / Utilization *</label>
              <input
                type="text"
                value={purpose}
                onChange={e => setPurpose(e.target.value)}
                placeholder="e.g. Working capital for Kejetia shop inventory"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1.5">Collateral / Security Notes</label>
              <input
                type="text"
                value={collateralNotes}
                onChange={e => setCollateralNotes(e.target.value)}
                placeholder="e.g. Shop stock valuation & shop agreement"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Guarantor Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-300 font-semibold mb-1.5">Guarantor Full Name</label>
              <input
                type="text"
                value={guarantorName}
                onChange={e => setGuarantorName(e.target.value)}
                placeholder="e.g. Sampson Mensah"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-slate-300 font-semibold mb-1.5">Guarantor Phone Number</label>
              <input
                type="text"
                value={guarantorPhone}
                onChange={e => setGuarantorPhone(e.target.value)}
                placeholder="e.g. +233 24 000 0000"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Admin Approval Option */}
          {session.role === 'ADMIN' && (
            <div className="flex items-center space-x-2 pt-2 border-t border-slate-800">
              <input
                type="checkbox"
                id="autoApprove"
                checked={autoApprove}
                onChange={e => setAutoApprove(e.target.checked)}
                className="w-4 h-4 rounded text-amber-500 bg-slate-800 border-slate-700 focus:ring-amber-500"
              />
              <label htmlFor="autoApprove" className="text-slate-300 text-xs font-semibold cursor-pointer">
                Immediately Approve & Disburse Facility as <span className="text-amber-400">{session.adminName || 'Mr. Boakye'}</span>
              </label>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-700 text-slate-300 hover:bg-slate-800 font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-slate-950 font-extrabold shadow-lg shadow-amber-950/50 flex items-center space-x-2 cursor-pointer active:scale-95 transition-all"
            >
              <Check className="w-4 h-4" />
              <span>{autoApprove ? 'Approve & Create Loan' : 'Submit Loan Request'}</span>
            </button>
          </div>

        </form>
      </motion.div>
    </div>
  );
};
