
export interface Product {
  id: string;
  name: string;
  sku: string;
  price: number;
  cost: number;
  stock: number;
  minStock: number;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  gstin: string;
}

export interface InvoiceItem {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  taxRate: number; // 0, 5, 12, 18, 28
}

export interface Invoice {
  id: string;
  number: string;
  customerId: string;
  customerName: string;
  date: string;
  dueDate: string;
  items: InvoiceItem[];
  subtotal: number;
  taxTotal: number;
  total: number;
  status: 'Draft' | 'Sent' | 'Paid' | 'Partially Paid' | 'Overdue';
  payments: Payment[];
  createdBy: string; // User ID
  createdByName: string; // User Name
  template?: 'Simple' | 'Professional';
}

export interface Payment {
  id: string;
  invoiceId: string;
  date: string;
  amount: number;
  method: 'Cash' | 'Bank' | 'UPI' | 'Card';
  recordedBy: string;
}

export interface JournalEntry {
  id: string;
  date: string;
  description: string;
  debits: { account: string; amount: number }[];
  credits: { account: string; amount: number }[];
}

export type UserRole = 'OWNER' | 'ACCOUNTANT';

export interface User {
  id: string;
  username: string;
  passwordHash: string; // Simple simulation
  role: UserRole;
  name: string;
}

export type ViewState = 
  | 'DASHBOARD' 
  | 'INVOICES' 
  | 'CREATE_INVOICE' 
  | 'CUSTOMERS' 
  | 'ADD_CUSTOMER'
  | 'INVENTORY' 
  | 'ADD_PRODUCT'
  | 'REPORTS' 
  | 'OCR' 
  | 'SETTINGS';
