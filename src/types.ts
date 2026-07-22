export type Role = 'ADMIN' | 'CUSTOMER';

export type LoanStatus = 'PENDING_APPROVAL' | 'ACTIVE' | 'COMPLETED' | 'DEFAULTED' | 'REJECTED';

export type PaymentStatus = 'PAID' | 'PENDING' | 'OVERDUE' | 'PARTIAL';

export type RepaymentFrequency = 'WEEKLY' | 'BI_WEEKLY' | 'MONTHLY';

export type PaymentMethod = 'MOBILE_MONEY_MTN' | 'MOBILE_MONEY_TELECEL' | 'CASH' | 'BANK_TRANSFER';

export type ProductType = 'SME_COMMERCIAL' | 'PERSONAL_MICRO' | 'TRADER_DAILY' | 'AGRI_BUSINESS';

export interface Customer {
  id: string;
  accountNumber: string;
  fullName: string;
  phone: string;
  email: string;
  idType: string;
  idNumber: string;
  occupation: string;
  address: string;
  pin: string; // 4 digit PIN for customer login
  creditScore: number;
  joinedDate: string;
  status: 'ACTIVE' | 'SUSPENDED' | 'PENDING_VERIFICATION';
  avatarUrl?: string;
}

export interface RepaymentScheduleItem {
  installmentNo: number;
  dueDate: string;
  amountDue: number;
  principalComponent: number;
  interestComponent: number;
  amountPaid: number;
  status: PaymentStatus;
  paidDate?: string;
}

export interface Loan {
  id: string;
  loanNumber: string;
  customerId: string;
  customerName: string;
  accountNumber: string;
  productType: ProductType;
  productName: string;
  principalAmount: number;
  interestRate: number; // annual percentage rate or flat rate e.g. 15%
  durationMonths: number;
  repaymentFrequency: RepaymentFrequency;
  startDate: string;
  endDate: string;
  status: LoanStatus;
  approvedBy?: string; // e.g. "Mr. Boakye"
  approvedDate?: string;
  disbursementDate?: string;
  purpose: string;
  collateralNotes?: string;
  guarantorName?: string;
  guarantorPhone?: string;
  totalInterest: number;
  totalPayable: number;
  totalPaid: number;
  outstandingBalance: number;
  nextDueDate: string;
  nextAmountDue: number;
  schedule: RepaymentScheduleItem[];
}

export interface Repayment {
  id: string;
  receiptNumber: string;
  loanId: string;
  loanNumber: string;
  customerId: string;
  customerName: string;
  accountNumber: string;
  amount: number;
  paymentDate: string;
  paymentMethod: PaymentMethod;
  transactionRef: string;
  recordedBy: string; // "Mr. Boakye" or officer
  notes?: string;
  principalApplied: number;
  interestApplied: number;
  penaltyApplied?: number;
}

export interface LoanProduct {
  id: string;
  name: string;
  code: ProductType;
  minAmount: number;
  maxAmount: number;
  minDurationMonths: number;
  maxDurationMonths: number;
  defaultInterestRate: number;
  description: string;
  frequencyOptions: RepaymentFrequency[];
}

export interface BankStats {
  totalDisbursed: number;
  totalCollected: number;
  totalOutstanding: number;
  activeLoansCount: number;
  pendingApprovalsCount: number;
  overdueLoansCount: number;
  collectionRate: number; // percentage e.g. 94.5%
}

export interface UserSession {
  role: Role;
  customerId?: string; // set if customer
  adminName?: string; // "Mr. Boakye" if admin
}
