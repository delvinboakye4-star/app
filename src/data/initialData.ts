import { Customer, Loan, LoanProduct, Repayment } from '../types';
import { calculateLoanSchedule } from '../utils/loanCalculators';

export const INITIAL_PRODUCTS: LoanProduct[] = [
  {
    id: 'prod-1',
    name: 'SME Business Credit',
    code: 'SME_COMMERCIAL',
    minAmount: 5000,
    maxAmount: 100000,
    minDurationMonths: 3,
    maxDurationMonths: 24,
    defaultInterestRate: 16.5,
    description: 'Tailored for small and medium enterprises needing working capital, equipment, or expansion funds.',
    frequencyOptions: ['BI_WEEKLY', 'MONTHLY'],
  },
  {
    id: 'prod-2',
    name: 'Market Trader Express',
    code: 'TRADER_DAILY',
    minAmount: 1000,
    maxAmount: 25000,
    minDurationMonths: 1,
    maxDurationMonths: 6,
    defaultInterestRate: 14.0,
    description: 'Fast disbursement for daily market vendors and shopkeepers in Kejetia, Adum, and local markets.',
    frequencyOptions: ['WEEKLY', 'BI_WEEKLY'],
  },
  {
    id: 'prod-3',
    name: 'Personal Micro Loan',
    code: 'PERSONAL_MICRO',
    minAmount: 500,
    maxAmount: 15000,
    minDurationMonths: 1,
    maxDurationMonths: 12,
    defaultInterestRate: 18.0,
    description: 'Quick micro loans for urgent personal expenses, education fees, or home improvements.',
    frequencyOptions: ['WEEKLY', 'MONTHLY'],
  },
  {
    id: 'prod-4',
    name: 'Agri-Business Enterprise',
    code: 'AGRI_BUSINESS',
    minAmount: 3000,
    maxAmount: 50000,
    minDurationMonths: 3,
    maxDurationMonths: 18,
    defaultInterestRate: 15.0,
    description: 'Flexible crop cycle loan for farmers, agro-input suppliers, and food processing vendors.',
    frequencyOptions: ['BI_WEEKLY', 'MONTHLY'],
  },
];

export const INITIAL_CUSTOMERS: Customer[] = [
  {
    id: 'cust-101',
    accountNumber: '102-88439201',
    fullName: 'Kwame Mensah',
    phone: '+233 24 412 3456',
    email: 'kwame.mensah@gmail.com',
    idType: 'Ghana Card',
    idNumber: 'GHA-722104928-1',
    occupation: 'Textile Trader (Kejetia Market)',
    address: 'Plot 14, Block B, Adum, Kumasi',
    pin: '1234',
    creditScore: 780,
    joinedDate: '2024-02-15',
    status: 'ACTIVE',
  },
  {
    id: 'cust-102',
    accountNumber: '102-77102934',
    fullName: 'Abena Osei',
    phone: '+233 20 890 1234',
    email: 'abena.boutique@yahoo.com',
    idType: 'Ghana Card',
    idNumber: 'GHA-883019283-4',
    occupation: 'Fashion Boutique Owner',
    address: 'Shop 42, Bantama High Street, Kumasi',
    pin: '2233',
    creditScore: 820,
    joinedDate: '2023-11-10',
    status: 'ACTIVE',
  },
  {
    id: 'cust-103',
    accountNumber: '102-44910283',
    fullName: 'Kofi Appiah',
    phone: '+233 55 334 9876',
    email: 'appiah.coldstore@gmail.com',
    idType: 'Ghana Card',
    idNumber: 'GHA-110293847-9',
    occupation: 'Cold Store & Agro Vendor',
    address: 'Asafo Market Road, Kumasi',
    pin: '4455',
    creditScore: 690,
    joinedDate: '2024-05-20',
    status: 'ACTIVE',
  },
  {
    id: 'cust-104',
    accountNumber: '102-66381029',
    fullName: 'Akua Mensah Darko',
    phone: '+233 24 555 8822',
    email: 'akua.darko@hotmail.com',
    idType: 'Ghana Card',
    idNumber: 'GHA-449102938-2',
    occupation: 'Licensed Pharmacy Operator',
    address: 'Dankwa Circle, Suame, Kumasi',
    pin: '9988',
    creditScore: 850,
    joinedDate: '2023-08-01',
    status: 'ACTIVE',
  },
  {
    id: 'cust-105',
    accountNumber: '102-99301928',
    fullName: 'Yaw Boakye Frimpong',
    phone: '+233 27 711 0022',
    email: 'yaw.frimpong@gmail.com',
    idType: 'Ghana Card',
    idNumber: 'GHA-992019283-0',
    occupation: 'Transport Services Owner',
    address: 'Mile 4, Sunyani Road, Kumasi',
    pin: '5566',
    creditScore: 710,
    joinedDate: '2024-01-08',
    status: 'ACTIVE',
  },
];

// Helper to construct pre-populated loans with schedule items
function buildInitialLoans(): { loans: Loan[]; repayments: Repayment[] } {
  // Loan 1: Kwame Mensah - Active Market Trader Express (GH₵ 12,000)
  const calc1 = calculateLoanSchedule(12000, 14, 6, 'MONTHLY', '2026-01-10');
  // Mark first 4 installments as paid
  const schedule1 = calc1.schedule.map((item, index) => {
    if (index < 4) {
      return {
        ...item,
        amountPaid: item.amountDue,
        status: 'PAID' as const,
        paidDate: `2026-0${index + 2}-10`,
      };
    }
    if (index === 4) {
      return {
        ...item,
        status: 'PENDING' as const,
      };
    }
    return item;
  });

  const paidAmount1 = schedule1.filter(s => s.status === 'PAID').reduce((acc, curr) => acc + curr.amountPaid, 0);

  const loan1: Loan = {
    id: 'loan-101',
    loanNumber: 'AOMCU-LN-88120',
    customerId: 'cust-101',
    customerName: 'Kwame Mensah',
    accountNumber: '102-88439201',
    productType: 'TRADER_DAILY',
    productName: 'Market Trader Express',
    principalAmount: 12000,
    interestRate: 14,
    durationMonths: 6,
    repaymentFrequency: 'MONTHLY',
    startDate: '2026-01-10',
    endDate: '2026-07-10',
    status: 'ACTIVE',
    approvedBy: 'Mr. Boakye',
    approvedDate: '2026-01-08',
    disbursementDate: '2026-01-10',
    purpose: 'Stocking wholesale wax print fabrics for Kejetia shop',
    collateralNotes: 'Shop inventory and guarantor sign-off',
    guarantorName: 'Osei Kwadwo (President, Kejetia Traders Assoc.)',
    guarantorPhone: '+233 24 100 2938',
    totalInterest: calc1.totalInterest,
    totalPayable: calc1.totalPayable,
    totalPaid: paidAmount1,
    outstandingBalance: Math.max(0, calc1.totalPayable - paidAmount1),
    nextDueDate: schedule1[4].dueDate,
    nextAmountDue: schedule1[4].amountDue,
    schedule: schedule1,
  };

  // Loan 2: Abena Osei - SME Business Credit (GH₵ 35,000)
  const calc2 = calculateLoanSchedule(35000, 16.5, 12, 'MONTHLY', '2025-10-15');
  const schedule2 = calc2.schedule.map((item, index) => {
    if (index < 8) {
      return {
        ...item,
        amountPaid: item.amountDue,
        status: 'PAID' as const,
        paidDate: `2025-${(index + 11) % 12 || 12}-15`,
      };
    }
    return item;
  });
  const paidAmount2 = schedule2.filter(s => s.status === 'PAID').reduce((acc, curr) => acc + curr.amountPaid, 0);

  const loan2: Loan = {
    id: 'loan-102',
    loanNumber: 'AOMCU-LN-99214',
    customerId: 'cust-102',
    customerName: 'Abena Osei',
    accountNumber: '102-77102934',
    productType: 'SME_COMMERCIAL',
    productName: 'SME Business Credit',
    principalAmount: 35000,
    interestRate: 16.5,
    durationMonths: 12,
    repaymentFrequency: 'MONTHLY',
    startDate: '2025-10-15',
    endDate: '2026-10-15',
    status: 'ACTIVE',
    approvedBy: 'Mr. Boakye',
    approvedDate: '2025-10-12',
    disbursementDate: '2025-10-15',
    purpose: 'Opening second boutique branch at Adum Shopping Arcade',
    collateralNotes: 'Commercial store lease contract & store fittings',
    guarantorName: 'Dr. Ernest Osei',
    guarantorPhone: '+233 20 111 4455',
    totalInterest: calc2.totalInterest,
    totalPayable: calc2.totalPayable,
    totalPaid: paidAmount2,
    outstandingBalance: Math.max(0, calc2.totalPayable - paidAmount2),
    nextDueDate: schedule2[8].dueDate,
    nextAmountDue: schedule2[8].amountDue,
    schedule: schedule2,
  };

  // Loan 3: Kofi Appiah - Agri-Business Loan (Pending Approval)
  const calc3 = calculateLoanSchedule(18000, 15.0, 8, 'MONTHLY', '2026-07-25');
  const loan3: Loan = {
    id: 'loan-103',
    loanNumber: 'AOMCU-LN-44109',
    customerId: 'cust-103',
    customerName: 'Kofi Appiah',
    accountNumber: '102-44910283',
    productType: 'AGRI_BUSINESS',
    productName: 'Agri-Business Enterprise',
    principalAmount: 18000,
    interestRate: 15.0,
    durationMonths: 8,
    repaymentFrequency: 'MONTHLY',
    startDate: '2026-07-25',
    endDate: '2027-03-25',
    status: 'PENDING_APPROVAL',
    purpose: 'Purchase of 3 modern deep freezer units for cold store',
    collateralNotes: 'Cold store equipment title docs',
    guarantorName: 'Sampson Mensah',
    guarantorPhone: '+233 55 990 0011',
    totalInterest: calc3.totalInterest,
    totalPayable: calc3.totalPayable,
    totalPaid: 0,
    outstandingBalance: calc3.totalPayable,
    nextDueDate: calc3.schedule[0].dueDate,
    nextAmountDue: calc3.schedule[0].amountDue,
    schedule: calc3.schedule,
  };

  // Loan 4: Akua Mensah Darko - Personal Micro Loan (Completed)
  const calc4 = calculateLoanSchedule(8000, 18.0, 6, 'MONTHLY', '2025-06-01');
  const schedule4 = calc4.schedule.map((item, index) => ({
    ...item,
    amountPaid: item.amountDue,
    status: 'PAID' as const,
    paidDate: `2025-0${index + 7}-01`,
  }));

  const loan4: Loan = {
    id: 'loan-104',
    loanNumber: 'AOMCU-LN-11002',
    customerId: 'cust-104',
    customerName: 'Akua Mensah Darko',
    accountNumber: '102-66381029',
    productType: 'PERSONAL_MICRO',
    productName: 'Personal Micro Loan',
    principalAmount: 8000,
    interestRate: 18.0,
    durationMonths: 6,
    repaymentFrequency: 'MONTHLY',
    startDate: '2025-06-01',
    endDate: '2025-12-01',
    status: 'COMPLETED',
    approvedBy: 'Mr. Boakye',
    approvedDate: '2025-05-28',
    disbursementDate: '2025-06-01',
    purpose: 'Pharmacy renovation and air conditioning installation',
    totalInterest: calc4.totalInterest,
    totalPayable: calc4.totalPayable,
    totalPaid: calc4.totalPayable,
    outstandingBalance: 0,
    nextDueDate: 'Completed',
    nextAmountDue: 0,
    schedule: schedule4,
  };

  // Sample Repayment Records
  const repayments: Repayment[] = [
    {
      id: 'rep-1',
      receiptNumber: 'REC-202602-1092',
      loanId: 'loan-101',
      loanNumber: 'AOMCU-LN-88120',
      customerId: 'cust-101',
      customerName: 'Kwame Mensah',
      accountNumber: '102-88439201',
      amount: schedule1[0].amountDue,
      paymentDate: '2026-02-10',
      paymentMethod: 'MOBILE_MONEY_MTN',
      transactionRef: 'MTN-88392019382',
      recordedBy: 'Mr. Boakye',
      notes: 'February installment via MTN Mobile Money',
      principalApplied: schedule1[0].principalComponent,
      interestApplied: schedule1[0].interestComponent,
    },
    {
      id: 'rep-2',
      receiptNumber: 'REC-202603-2281',
      loanId: 'loan-101',
      loanNumber: 'AOMCU-LN-88120',
      customerId: 'cust-101',
      customerName: 'Kwame Mensah',
      accountNumber: '102-88439201',
      amount: schedule1[1].amountDue,
      paymentDate: '2026-03-10',
      paymentMethod: 'CASH',
      transactionRef: 'OTC-99482',
      recordedBy: 'Mr. Boakye',
      notes: 'Over-the-counter cash repayment',
      principalApplied: schedule1[1].principalComponent,
      interestApplied: schedule1[1].interestComponent,
    },
    {
      id: 'rep-3',
      receiptNumber: 'REC-202604-3392',
      loanId: 'loan-101',
      loanNumber: 'AOMCU-LN-88120',
      customerId: 'cust-101',
      customerName: 'Kwame Mensah',
      accountNumber: '102-88439201',
      amount: schedule1[2].amountDue,
      paymentDate: '2026-04-10',
      paymentMethod: 'MOBILE_MONEY_TELECEL',
      transactionRef: 'TEL-44910293',
      recordedBy: 'Mr. Boakye',
      notes: 'April repayment via Telecel Cash',
      principalApplied: schedule1[2].principalComponent,
      interestApplied: schedule1[2].interestComponent,
    },
    {
      id: 'rep-4',
      receiptNumber: 'REC-202605-8821',
      loanId: 'loan-102',
      loanNumber: 'AOMCU-LN-99214',
      customerId: 'cust-102',
      customerName: 'Abena Osei',
      accountNumber: '102-77102934',
      amount: schedule2[0].amountDue,
      paymentDate: '2026-05-15',
      paymentMethod: 'BANK_TRANSFER',
      transactionRef: 'GCB-TRF-902183',
      recordedBy: 'Mr. Boakye',
      notes: 'Direct bank transfer from GCB Bank',
      principalApplied: schedule2[0].principalComponent,
      interestApplied: schedule2[0].interestComponent,
    },
  ];

  return {
    loans: [loan1, loan2, loan3, loan4],
    repayments,
  };
}

const { loans, repayments } = buildInitialLoans();

export const INITIAL_LOANS = loans;
export const INITIAL_REPAYMENTS = repayments;
