export function formatCurrency(amount: number, currencySymbol: string = 'GH₵'): string {
  if (isNaN(amount)) return `${currencySymbol} 0.00`;
  return `${currencySymbol} ${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatDate(dateString: string): string {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatDateTime(dateString: string): string {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}

export function generateReceiptNumber(): string {
  const timestamp = Date.now().toString().slice(-6);
  const random = Math.floor(1000 + Math.random() * 9000);
  return `REC-${timestamp}-${random}`;
}

export function generateLoanNumber(): string {
  const random = Math.floor(10000 + Math.random() * 90000);
  return `AOMCU-LN-${random}`;
}

export function generateAccountNumber(): string {
  const random = Math.floor(10000000 + Math.random() * 90000000);
  return `102-${random}`;
}

export function getPaymentMethodName(method: string): string {
  switch (method) {
    case 'MOBILE_MONEY_MTN':
      return 'MTN Mobile Money';
    case 'MOBILE_MONEY_TELECEL':
      return 'Telecel Cash (Vodafone)';
    case 'CASH':
      return 'Cash Payment (Over-the-Counter)';
    case 'BANK_TRANSFER':
      return 'Bank Wire / Direct Deposit';
    default:
      return method;
  }
}

export function getProductName(code: string): string {
  switch (code) {
    case 'SME_COMMERCIAL':
      return 'SME Business Credit';
    case 'PERSONAL_MICRO':
      return 'Personal Micro Loan';
    case 'TRADER_DAILY':
      return 'Market Trader Express';
    case 'AGRI_BUSINESS':
      return 'Agri-Business Enterprise';
    default:
      return code;
  }
}
