import { RepaymentFrequency, RepaymentScheduleItem } from '../types';

export function calculateLoanSchedule(
  principal: number,
  annualInterestRate: number, // percentage e.g. 18 = 18%
  durationMonths: number,
  frequency: RepaymentFrequency,
  startDateStr: string
): {
  schedule: RepaymentScheduleItem[];
  totalInterest: number;
  totalPayable: number;
} {
  let numInstallments = durationMonths;
  let daysInterval = 30;

  if (frequency === 'WEEKLY') {
    numInstallments = Math.round(durationMonths * 4.33);
    daysInterval = 7;
  } else if (frequency === 'BI_WEEKLY') {
    numInstallments = Math.round(durationMonths * 2.16);
    daysInterval = 14;
  } else {
    // MONTHLY
    numInstallments = durationMonths;
    daysInterval = 30;
  }

  // Flat rate interest formula commonly used in micro-finance:
  // Total Interest = Principal * (Interest Rate / 100) * (durationMonths / 12)
  const totalInterest = Math.round(principal * (annualInterestRate / 100) * (durationMonths / 12) * 100) / 100;
  const totalPayable = principal + totalInterest;

  const installmentAmount = Math.round((totalPayable / numInstallments) * 100) / 100;
  const principalPerInstallment = Math.round((principal / numInstallments) * 100) / 100;
  const interestPerInstallment = Math.round((totalInterest / numInstallments) * 100) / 100;

  const startDate = new Date(startDateStr);
  const schedule: RepaymentScheduleItem[] = [];

  for (let i = 1; i <= numInstallments; i++) {
    const dueDate = new Date(startDate);
    dueDate.setDate(dueDate.getDate() + i * daysInterval);

    // For last installment adjust rounding discrepancy
    const isLast = i === numInstallments;
    const currentPrincipal = isLast
      ? principal - principalPerInstallment * (numInstallments - 1)
      : principalPerInstallment;
    const currentInterest = isLast
      ? totalInterest - interestPerInstallment * (numInstallments - 1)
      : interestPerInstallment;
    const currentDue = Math.round((currentPrincipal + currentInterest) * 100) / 100;

    schedule.push({
      installmentNo: i,
      dueDate: dueDate.toISOString().split('T')[0],
      amountDue: currentDue,
      principalComponent: Math.round(currentPrincipal * 100) / 100,
      interestComponent: Math.round(currentInterest * 100) / 100,
      amountPaid: 0,
      status: 'PENDING',
    });
  }

  return {
    schedule,
    totalInterest: Math.round(totalInterest * 100) / 100,
    totalPayable: Math.round(totalPayable * 100) / 100,
  };
}
