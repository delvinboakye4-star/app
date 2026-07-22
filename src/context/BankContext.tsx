import React, { createContext, useContext, useState, useEffect } from 'react';
import { Customer, Loan, LoanProduct, PaymentMethod, Repayment, Role, UserSession } from '../types';
import { INITIAL_CUSTOMERS, INITIAL_LOANS, INITIAL_PRODUCTS, INITIAL_REPAYMENTS } from '../data/initialData';
import { generateLoanNumber, generateReceiptNumber } from '../utils/formatters';
import { calculateLoanSchedule } from '../utils/loanCalculators';

interface BankContextType {
  customers: Customer[];
  loans: Loan[];
  repayments: Repayment[];
  products: LoanProduct[];
  session: UserSession;
  currencySymbol: string;
  setCurrencySymbol: (symbol: string) => void;
  setSession: (session: UserSession) => void;
  activeCustomer: Customer | null;
  
  // Actions
  addCustomer: (customerData: Omit<Customer, 'id' | 'accountNumber' | 'joinedDate'>) => Customer;
  deleteCustomer: (customerId: string) => void;
  applyForLoan: (loanData: {
    customerId: string;
    productType: LoanProduct['code'];
    principalAmount: number;
    durationMonths: number;
    repaymentFrequency: Loan['repaymentFrequency'];
    purpose: string;
    collateralNotes?: string;
    guarantorName?: string;
    guarantorPhone?: string;
  }) => void;
  approveLoan: (loanId: string, adminName?: string) => void;
  rejectLoan: (loanId: string) => void;
  recordRepayment: (repaymentData: {
    loanId: string;
    amount: number;
    paymentMethod: PaymentMethod;
    transactionRef: string;
    notes?: string;
    recordedBy?: string;
  }) => Repayment;
  resetToInitialData: () => void;
  getLoanById: (id: string) => Loan | undefined;
  getCustomerById: (id: string) => Customer | undefined;
}

const BankContext = createContext<BankContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'adrich_microcredit_data_v1';

export const BankProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currencySymbol, setCurrencySymbol] = useState<string>('GH₵');
  
  // Active session default: Administrator (Mr. Boakye)
  const [session, setSession] = useState<UserSession>({
    role: 'ADMIN',
    adminName: 'Mr. Boakye',
  });

  const [customers, setCustomers] = useState<Customer[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_customers`);
    return saved ? JSON.parse(saved) : INITIAL_CUSTOMERS;
  });

  const [loans, setLoans] = useState<Loan[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_loans`);
    return saved ? JSON.parse(saved) : INITIAL_LOANS;
  });

  const [repayments, setRepayments] = useState<Repayment[]>(() => {
    const saved = localStorage.getItem(`${LOCAL_STORAGE_KEY}_repayments`);
    return saved ? JSON.parse(saved) : INITIAL_REPAYMENTS;
  });

  const [products] = useState<LoanProduct[]>(INITIAL_PRODUCTS);

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_customers`, JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_loans`, JSON.stringify(loans));
  }, [loans]);

  useEffect(() => {
    localStorage.setItem(`${LOCAL_STORAGE_KEY}_repayments`, JSON.stringify(repayments));
  }, [repayments]);

  // Derived current customer object
  const activeCustomer = session.role === 'CUSTOMER' && session.customerId
    ? customers.find(c => c.id === session.customerId) || null
    : null;

  const getLoanById = (id: string) => loans.find(l => l.id === id);
  const getCustomerById = (id: string) => customers.find(c => c.id === id);

  // Add new customer
  const addCustomer = (customerData: Omit<Customer, 'id' | 'accountNumber' | 'joinedDate'>): Customer => {
    const newId = `cust-${Date.now()}`;
    const newAcc = `102-${Math.floor(10000000 + Math.random() * 90000000)}`;
    const newCust: Customer = {
      ...customerData,
      id: newId,
      accountNumber: newAcc,
      joinedDate: new Date().toISOString().split('T')[0],
      status: 'ACTIVE',
    };
    setCustomers(prev => [newCust, ...prev]);
    return newCust;
  };

  // Delete customer (e.g. after loan payoff)
  const deleteCustomer = (customerId: string) => {
    setCustomers(prev => prev.filter(c => c.id !== customerId));
    // If currently logged in as this customer, revert session to ADMIN
    if (session.role === 'CUSTOMER' && session.customerId === customerId) {
      setSession({ role: 'ADMIN', adminName: 'Mr. Boakye' });
    }
  };

  // Apply for loan
  const applyForLoan = (data: {
    customerId: string;
    productType: LoanProduct['code'];
    principalAmount: number;
    durationMonths: number;
    repaymentFrequency: Loan['repaymentFrequency'];
    purpose: string;
    collateralNotes?: string;
    guarantorName?: string;
    guarantorPhone?: string;
  }) => {
    const customer = customers.find(c => c.id === data.customerId);
    const product = products.find(p => p.code === data.productType);
    if (!customer || !product) return;

    const interestRate = product.defaultInterestRate;
    const today = new Date().toISOString().split('T')[0];

    const calc = calculateLoanSchedule(
      data.principalAmount,
      interestRate,
      data.durationMonths,
      data.repaymentFrequency,
      today
    );

    const endDate = calc.schedule[calc.schedule.length - 1]?.dueDate || today;

    const newLoan: Loan = {
      id: `loan-${Date.now()}`,
      loanNumber: generateLoanNumber(),
      customerId: customer.id,
      customerName: customer.fullName,
      accountNumber: customer.accountNumber,
      productType: data.productType,
      productName: product.name,
      principalAmount: data.principalAmount,
      interestRate,
      durationMonths: data.durationMonths,
      repaymentFrequency: data.repaymentFrequency,
      startDate: today,
      endDate,
      status: 'PENDING_APPROVAL',
      purpose: data.purpose,
      collateralNotes: data.collateralNotes || 'None provided',
      guarantorName: data.guarantorName || 'N/A',
      guarantorPhone: data.guarantorPhone || 'N/A',
      totalInterest: calc.totalInterest,
      totalPayable: calc.totalPayable,
      totalPaid: 0,
      outstandingBalance: calc.totalPayable,
      nextDueDate: calc.schedule[0].dueDate,
      nextAmountDue: calc.schedule[0].amountDue,
      schedule: calc.schedule,
    };

    setLoans(prev => [newLoan, ...prev]);
  };

  // Approve loan (Mr. Boakye)
  const approveLoan = (loanId: string, adminName: string = 'Mr. Boakye') => {
    const today = new Date().toISOString().split('T')[0];
    setLoans(prev =>
      prev.map(loan => {
        if (loan.id === loanId) {
          return {
            ...loan,
            status: 'ACTIVE',
            approvedBy: adminName,
            approvedDate: today,
            disbursementDate: today,
          };
        }
        return loan;
      })
    );
  };

  // Reject loan
  const rejectLoan = (loanId: string) => {
    setLoans(prev =>
      prev.map(loan => {
        if (loan.id === loanId) {
          return {
            ...loan,
            status: 'REJECTED',
          };
        }
        return loan;
      })
    );
  };

  // Record Repayment
  const recordRepayment = (data: {
    loanId: string;
    amount: number;
    paymentMethod: PaymentMethod;
    transactionRef: string;
    notes?: string;
    recordedBy?: string;
  }): Repayment => {
    const loan = loans.find(l => l.id === data.loanId);
    if (!loan) throw new Error('Loan not found');

    const today = new Date().toISOString().split('T')[0];
    const receiptNum = generateReceiptNumber();

    // Calculate allocation between principal and interest
    const interestRatio = loan.totalInterest / loan.totalPayable;
    const interestApplied = Math.round(data.amount * interestRatio * 100) / 100;
    const principalApplied = Math.round((data.amount - interestApplied) * 100) / 100;

    const newRepayment: Repayment = {
      id: `rep-${Date.now()}`,
      receiptNumber: receiptNum,
      loanId: loan.id,
      loanNumber: loan.loanNumber,
      customerId: loan.customerId,
      customerName: loan.customerName,
      accountNumber: loan.accountNumber,
      amount: data.amount,
      paymentDate: today,
      paymentMethod: data.paymentMethod,
      transactionRef: data.transactionRef || `REF-${Math.floor(100000 + Math.random() * 900000)}`,
      recordedBy: data.recordedBy || session.adminName || 'Mr. Boakye',
      notes: data.notes,
      principalApplied,
      interestApplied,
    };

    // Update loan state and schedule items
    setLoans(prevLoans =>
      prevLoans.map(l => {
        if (l.id === data.loanId) {
          const newTotalPaid = Math.round((l.totalPaid + data.amount) * 100) / 100;
          const newOutstanding = Math.max(0, Math.round((l.totalPayable - newTotalPaid) * 100) / 100);
          const isCompleted = newOutstanding <= 0.01;

          // Apply payment to schedule sequentially
          let remainingPayment = data.amount;
          const updatedSchedule = l.schedule.map(item => {
            if (remainingPayment <= 0 || item.status === 'PAID') {
              return item;
            }

            const unPaidDue = item.amountDue - item.amountPaid;
            if (remainingPayment >= unPaidDue) {
              remainingPayment -= unPaidDue;
              return {
                ...item,
                amountPaid: item.amountDue,
                status: 'PAID' as const,
                paidDate: today,
              };
            } else {
              const newlyPaid = item.amountPaid + remainingPayment;
              remainingPayment = 0;
              return {
                ...item,
                amountPaid: Math.round(newlyPaid * 100) / 100,
                status: 'PARTIAL' as const,
                paidDate: today,
              };
            }
          });

          // Find next due item
          const nextPending = updatedSchedule.find(s => s.status === 'PENDING' || s.status === 'PARTIAL' || s.status === 'OVERDUE');

          return {
            ...l,
            totalPaid: newTotalPaid,
            outstandingBalance: newOutstanding,
            status: isCompleted ? 'COMPLETED' : l.status,
            nextDueDate: isCompleted ? 'Fully Repaid' : (nextPending?.dueDate || 'N/A'),
            nextAmountDue: isCompleted ? 0 : (nextPending ? (nextPending.amountDue - nextPending.amountPaid) : 0),
            schedule: updatedSchedule,
          };
        }
        return l;
      })
    );

    setRepayments(prev => [newRepayment, ...prev]);
    return newRepayment;
  };

  const resetToInitialData = () => {
    setCustomers(INITIAL_CUSTOMERS);
    setLoans(INITIAL_LOANS);
    setRepayments(INITIAL_REPAYMENTS);
    localStorage.removeItem(`${LOCAL_STORAGE_KEY}_customers`);
    localStorage.removeItem(`${LOCAL_STORAGE_KEY}_loans`);
    localStorage.removeItem(`${LOCAL_STORAGE_KEY}_repayments`);
  };

  return (
    <BankContext.Provider
      value={{
        customers,
        loans,
        repayments,
        products,
        session,
        currencySymbol,
        setCurrencySymbol,
        setSession,
        activeCustomer,
        addCustomer,
        deleteCustomer,
        applyForLoan,
        approveLoan,
        rejectLoan,
        recordRepayment,
        resetToInitialData,
        getLoanById,
        getCustomerById,
      }}
    >
      {children}
    </BankContext.Provider>
  );
};

export const useBank = () => {
  const context = useContext(BankContext);
  if (!context) {
    throw new Error('useBank must be used within a BankProvider');
  }
  return context;
};
