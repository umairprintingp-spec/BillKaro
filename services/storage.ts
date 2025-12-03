import { Invoice, Product, Customer, JournalEntry, User, Payment } from '../types';
import { INITIAL_PRODUCTS, INITIAL_CUSTOMERS, ACCOUNTS } from '../constants';

const KEY_DATA = 'ledgerlite_data_v2';

export interface AppData {
  users: User[];
  products: Product[];
  customers: Customer[];
  invoices: Invoice[];
  journal: JournalEntry[];
  organization: {
    name: string;
    gstin: string;
    address: string;
    upiId?: string; // e.g. merchant@okicici
    logo?: string; // Base64 image
  };
}

const DEFAULT_DATA: AppData = {
  users: [
    { 
      id: 'admin', 
      username: 'admin', 
      passwordHash: 'admin123', 
      role: 'OWNER', 
      name: 'Business Owner' 
    }
  ],
  products: INITIAL_PRODUCTS,
  customers: INITIAL_CUSTOMERS,
  invoices: [],
  journal: [],
  organization: {
    name: 'Demo Store',
    gstin: '07ABCDE1234F1Z5',
    address: '101, Main Street, India',
    upiId: '',
    logo: ''
  }
};

export const getStore = (): AppData => {
  const str = localStorage.getItem(KEY_DATA);
  if (!str) {
    localStorage.setItem(KEY_DATA, JSON.stringify(DEFAULT_DATA));
    return DEFAULT_DATA;
  }
  return JSON.parse(str);
};

export const saveStore = (data: AppData) => {
  localStorage.setItem(KEY_DATA, JSON.stringify(data));
};

export const generateId = () => Math.random().toString(36).substr(2, 9);

// Accounting Helpers
export const addJournalEntry = (
  data: AppData, 
  description: string, 
  debits: { account: string; amount: number }[], 
  credits: { account: string; amount: number }[]
) => {
  const entry: JournalEntry = {
    id: generateId(),
    date: new Date().toISOString(),
    description,
    debits,
    credits
  };
  data.journal.unshift(entry);
};

// Payment Helper
export const processPayment = (
  data: AppData, 
  invoiceId: string, 
  amount: number, 
  method: 'Cash' | 'Bank' | 'UPI' | 'Card',
  userId: string
): AppData => {
  const newData = { ...data };
  const invIndex = newData.invoices.findIndex(i => i.id === invoiceId);
  if (invIndex === -1) return data;

  const invoice = newData.invoices[invIndex];
  
  // Create Payment Record
  const payment: Payment = {
    id: generateId(),
    invoiceId,
    date: new Date().toISOString(),
    amount,
    method,
    recordedBy: userId
  };

  // Update Invoice
  invoice.payments.push(payment);
  
  const totalPaid = invoice.payments.reduce((sum, p) => sum + p.amount, 0);
  if (totalPaid >= invoice.total - 0.5) { // Tolerance for rounding
    invoice.status = 'Paid';
  } else {
    invoice.status = 'Partially Paid';
  }

  // Add Journal Entry (Dr Cash/Bank, Cr Accounts Receivable)
  const debitAccount = method === 'Cash' ? ACCOUNTS.CASH : ACCOUNTS.CASH; // In real app separate Bank/Cash
  addJournalEntry(
    newData,
    `Payment received for #${invoice.number} via ${method}`,
    [{ account: debitAccount, amount }],
    [{ account: ACCOUNTS.AR, amount }]
  );

  return newData;
};