import React, { useState } from 'react';
import { useBank } from '../../context/BankContext';
import { PaymentMethod, Repayment } from '../../types';
import { formatCurrency, getPaymentMethodName } from '../../utils/formatters';
import { Wallet, X, Check, ArrowRight, AlertCircle, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

interface RecordRepaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedLoanId?: string;
  onSuccess: (repayment: Repayment) => void;
}

export const RecordRepaymentModal: React.FC<RecordRepaymentModalProps> = ({
  isOpen,
  onClose,
  preselectedLoanId,
  onSuccess,
}) => {
  const { loans, recordRepayment, session, currencySymbol } = useBank();

  // Active loans available for repayment
  const activeLoans = loans.filter(l => l.status === 'ACTIVE' && l.outstandingBalance > 0);

  const [selectedLoanId, setSelectedLoanId] = useState<string>(
    preselectedLoanId || (activeLoans[0]?.id || '')
  );

  const selectedLoan = loans.find(l => l.id === selectedLoanId);

  const [amount, setAmount] = useState<string>(
    selectedLoan ? selectedLoan.nextAmountDue.toString() : ''
  );

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('MOBILE_MONEY_MTN');
  const [transactionRef, setTransactionRef] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [error, setError] = useState<string>('');

  if (!isOpen) return null;

  const handleLoanChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const loanId = e.target.value;
    setSelectedLoanId(loanId);
    const loan = loans.find(l => l.id === loanId);
    if (loan) {
      setAmount(loan.nextAmountDue > 0 ? loan.nextAmountDue.toString() : loan.outstandingBalance.toString());
    }
  };

  const handleQuickAmount = (type: 'EXACT_DUE' | 'FULL_PAYOFF' | 'HALF_DUE') => {
    if (!selectedLoan) return;
    if (type === 'EXACT_DUE') {
      setAmount(selectedLoan.nextAmountDue.toString());
    } else if (type === 'FULL_PAYOFF') {
      setAmount(selectedLoan.outstandingBalance.toString());
    } else if (type === 'HALF_DUE') {
      setAmount((Math.round((selectedLoan.nextAmountDue / 2) * 100) / 100).toString());
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!selectedLoan) {
      setError('Please select an active loan account.');
      return;
    }

    const numericAmount = parseFloat(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      setError('Please enter a valid payment amount greater than zero.');
      return;
    }

    if (numericAmount > selectedLoan.outstandingBalance + 0.01) {
      setError(`Amount cannot exceed the current outstanding loan balance of ${formatCurrency(selectedLoan.outstandingBalance, currencySymbol)}.`);
      return;
    }

    try {
      const repayment = recordRepayment({
        loanId: selectedLoan.id,
        amount: numericAmount,
        paymentMethod,
        transactionRef,
        notes,
        recordedBy: session.adminName || 'Mr. Boakye',
      });

      onSuccess(repayment);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to record repayment.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl max-w-lg w-full text-slate-100 overflow-hidden my-8"
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-900 p-6 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
              <Wallet className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h3 className="font-bold text-lg text-white font-serif">Record Repayment</h3>
              <p className="text-xs text-slate-400">Adrich Opportunity Micro Credit Union</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 text-xs">

          {error && (
            <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 p-3 rounded-xl flex items-center space-x-2 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {/* Select Active Loan */}
          <div>
            <label className="block text-slate-300 font-semibold mb-1.5">
              Select Customer / Active Loan Account *
            </label>
            <select
              value={selectedLoanId}
              onChange={handleLoanChange}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-slate-100 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              <option value="" disabled>-- Select Active Loan --</option>
              {activeLoans.map(loan => (
                <option key={loan.id} value={loan.id}>
                  {loan.customerName} ({loan.loanNumber}) - Due: {formatCurrency(loan.nextAmountDue, currencySymbol)}
                </option>
              ))}
            </select>
          </div>

          {selectedLoan && (
            <div className="bg-slate-800/80 border border-slate-700/80 rounded-xl p-4 space-y-2">
              <div className="flex justify-between items-center text-slate-400">
                <span>Account Number:</span>
                <span className="font-mono text-slate-200 font-medium">{selectedLoan.accountNumber}</span>
              </div>
              <div className="flex justify-between items-center text-slate-400">
                <span>Total Principal Borrowed:</span>
                <span className="font-semibold text-slate-200">{formatCurrency(selectedLoan.principalAmount, currencySymbol)}</span>
              </div>
              <div className="flex justify-between items-center text-slate-400">
                <span>Outstanding Balance:</span>
                <span className="font-bold text-amber-400">{formatCurrency(selectedLoan.outstandingBalance, currencySymbol)}</span>
              </div>
              <div className="flex justify-between items-center text-slate-400 pt-1 border-t border-slate-700/60">
                <span>Next Due Amount ({selectedLoan.nextDueDate}):</span>
                <span className="font-bold text-emerald-400">{formatCurrency(selectedLoan.nextAmountDue, currencySymbol)}</span>
              </div>
            </div>
          )}

          {/* Amount Field + Quick Buttons */}
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-slate-300 font-semibold">Repayment Amount ({currencySymbol}) *</label>
              {selectedLoan && (
                <div className="flex space-x-1.5 text-[10px]">
                  <button
                    type="button"
                    onClick={() => handleQuickAmount('EXACT_DUE')}
                    className="bg-slate-800 hover:bg-slate-700 text-emerald-400 px-2 py-0.5 rounded border border-slate-700 cursor-pointer"
                  >
                    Exact Due
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickAmount('FULL_PAYOFF')}
                    className="bg-slate-800 hover:bg-slate-700 text-amber-300 px-2 py-0.5 rounded border border-slate-700 cursor-pointer"
                  >
                    Full Payoff
                  </button>
                </div>
              )}
            </div>
            <input
              type="number"
              step="0.01"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              placeholder="e.g. 2000.00"
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2.5 text-emerald-300 font-mono font-bold text-base focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              required
            />
          </div>

          {/* Payment Method Selector */}
          <div>
            <label className="block text-slate-300 font-semibold mb-1.5">
              Payment Channel / Method *
            </label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'MOBILE_MONEY_MTN', label: 'MTN Mobile Money' },
                { id: 'MOBILE_MONEY_TELECEL', label: 'Telecel Cash' },
                { id: 'CASH', label: 'Over-the-Counter Cash' },
                { id: 'BANK_TRANSFER', label: 'Bank Direct Deposit' },
              ].map(method => (
                <button
                  type="button"
                  key={method.id}
                  onClick={() => setPaymentMethod(method.id as PaymentMethod)}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                    paymentMethod === method.id
                      ? 'bg-emerald-600/20 border-emerald-500 text-emerald-300 font-semibold'
                      : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span>{method.label}</span>
                  {paymentMethod === method.id && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                </button>
              ))}
            </div>
          </div>

          {/* Transaction Ref */}
          <div>
            <label className="block text-slate-300 font-semibold mb-1.5">
              Transaction Ref / Cheque No / MoMo ID
            </label>
            <input
              type="text"
              value={transactionRef}
              onChange={e => setTransactionRef(e.target.value)}
              placeholder="e.g. MTN-998230192 or OTC-CASH-441"
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-slate-200 focus:ring-2 focus:ring-emerald-500 focus:outline-none font-mono"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="block text-slate-300 font-semibold mb-1.5">
              Officer Notes (Optional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="e.g. Partial repayment for installment #3"
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-slate-200 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          {/* Officer Info */}
          <div className="text-[11px] text-slate-400 pt-2 border-t border-slate-800 flex justify-between items-center">
            <span>Recording Officer:</span>
            <span className="font-semibold text-amber-400">{session.adminName || 'Mr. Boakye'}</span>
          </div>

          {/* Action Footer */}
          <div className="flex items-center justify-end space-x-3 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-700 text-slate-300 hover:bg-slate-800 font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold shadow-lg shadow-emerald-950/50 flex items-center space-x-2 cursor-pointer active:scale-95 transition-all"
            >
              <span>Process & Issue Receipt</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

        </form>
      </motion.div>
    </div>
  );
};
