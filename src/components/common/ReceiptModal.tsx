import React from 'react';
import { Repayment } from '../../types';
import { formatCurrency, formatDate, getPaymentMethodName } from '../../utils/formatters';
import { Building2, CheckCircle2, Printer, X, Download, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';

interface ReceiptModalProps {
  repayment: Repayment | null;
  onClose: () => void;
  currencySymbol?: string;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({ repayment, onClose, currencySymbol = 'GH₵' }) => {
  if (!repayment) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 text-slate-800 my-8"
      >
        {/* Printable Area Container */}
        <div id="printable-receipt" className="p-6 sm:p-8">
          
          {/* Header Banner */}
          <div className="border-b-2 border-emerald-800 pb-5 mb-6 text-center relative">
            <div className="flex justify-center mb-2">
              <div className="w-12 h-12 bg-emerald-900 rounded-xl flex items-center justify-center text-amber-400 shadow-md">
                <Building2 className="w-7 h-7" />
              </div>
            </div>
            <h2 className="text-xl font-bold font-serif text-emerald-950 tracking-tight uppercase">
              Adrich Opportunity
            </h2>
            <p className="text-xs font-semibold text-emerald-800 uppercase tracking-widest">
              Micro Credit Union Limited
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              Head Office: Adum Commercial District, Kumasi, Ghana
            </p>
            <p className="text-[10px] text-slate-400">
              Tel: +233 32 208 9900 | Email: customercare@adrichcredit.com
            </p>

            <div className="mt-3 inline-block bg-emerald-50 border border-emerald-200 text-emerald-900 px-3 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider">
              Official Repayment Receipt
            </div>
          </div>

          {/* Receipt Key Info Grid */}
          <div className="grid grid-cols-2 gap-4 text-xs mb-6 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <span className="text-slate-500 block text-[10px] uppercase font-semibold">Receipt Number</span>
              <span className="font-mono font-bold text-slate-900 text-sm">{repayment.receiptNumber}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px] uppercase font-semibold">Date & Time</span>
              <span className="font-semibold text-slate-800">{formatDate(repayment.paymentDate)}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px] uppercase font-semibold">Customer Name</span>
              <span className="font-bold text-slate-900">{repayment.customerName}</span>
            </div>
            <div>
              <span className="text-slate-500 block text-[10px] uppercase font-semibold">Account Number</span>
              <span className="font-mono font-semibold text-slate-800">{repayment.accountNumber}</span>
            </div>
          </div>

          {/* Amount Paid Highlight Box */}
          <div className="bg-gradient-to-r from-emerald-900 to-teal-900 text-white rounded-xl p-5 mb-6 text-center shadow-inner">
            <span className="text-emerald-200 text-xs font-medium uppercase tracking-wider block">
              Total Amount Received
            </span>
            <span className="text-3xl font-extrabold font-mono text-amber-300 my-1 block">
              {formatCurrency(repayment.amount, currencySymbol)}
            </span>
            <div className="inline-flex items-center space-x-1 text-[11px] text-emerald-200 bg-emerald-800/60 px-2.5 py-0.5 rounded-md">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
              <span>Payment Successfully Processed</span>
            </div>
          </div>

          {/* Detailed Breakdown Table */}
          <div className="space-y-2 mb-6 text-xs">
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Loan Reference:</span>
              <span className="font-mono font-semibold text-slate-800">{repayment.loanNumber}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Payment Channel:</span>
              <span className="font-semibold text-slate-800">{getPaymentMethodName(repayment.paymentMethod)}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Transaction Ref / Cheque No:</span>
              <span className="font-mono font-semibold text-slate-800">{repayment.transactionRef}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Principal Portion:</span>
              <span className="font-medium text-slate-700">{formatCurrency(repayment.principalApplied, currencySymbol)}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Interest Portion:</span>
              <span className="font-medium text-slate-700">{formatCurrency(repayment.interestApplied, currencySymbol)}</span>
            </div>
            {repayment.notes && (
              <div className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="text-slate-500">Notes / Purpose:</span>
                <span className="font-medium text-slate-700 text-right max-w-[220px]">{repayment.notes}</span>
              </div>
            )}
          </div>

          {/* Signature & Verification Footer */}
          <div className="pt-4 border-t border-dashed border-slate-300 flex items-end justify-between">
            <div>
              <div className="flex items-center space-x-1 text-slate-500 text-[10px]">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Verified System Receipt</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-0.5">
                Issued by Adrich Opportunity Micro Credit
              </p>
            </div>

            <div className="text-right">
              <div className="font-serif italic text-sm font-bold text-slate-800 border-b border-slate-400 pb-0.5 px-2 inline-block">
                {repayment.recordedBy || 'Mr. Boakye'}
              </div>
              <p className="text-[10px] font-semibold text-slate-500 mt-1 uppercase">
                Authorized Signatory / Admin
              </p>
            </div>
          </div>

        </div>

        {/* Modal Action Buttons */}
        <div className="bg-slate-100 px-6 py-4 border-t border-slate-200 flex items-center justify-between no-print">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-200 rounded-lg transition-colors flex items-center space-x-1.5 cursor-pointer"
          >
            <X className="w-4 h-4" />
            <span>Close</span>
          </button>

          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrint}
              className="px-4 py-2 text-xs font-semibold bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg transition-all shadow-sm flex items-center space-x-1.5 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print Receipt</span>
            </button>
          </div>
        </div>

      </motion.div>
    </div>
  );
};
