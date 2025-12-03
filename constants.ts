import { Product, Customer, Invoice, JournalEntry } from './types';

export const TAX_RATES = [0, 5, 12, 18, 28];

export const INITIAL_PRODUCTS: Product[] = [
  { id: '1', name: 'Blue Pen', sku: 'BP100', price: 10, cost: 5, stock: 500, minStock: 50 },
  { id: '2', name: 'Notebook A4', sku: 'NB200', price: 150, cost: 90, stock: 120, minStock: 20 },
  { id: '3', name: 'Office Stapler', sku: 'ST300', price: 250, cost: 150, stock: 45, minStock: 10 },
  { id: '4', name: 'Sticky Notes', sku: 'SN001', price: 50, cost: 20, stock: 200, minStock: 30 },
];

export const INITIAL_CUSTOMERS: Customer[] = [
  { id: '1', name: 'Asha Traders', email: 'asha@test.com', phone: '9876543210', address: '123 Market Rd, Mumbai', gstin: '27ABCDE1234F1Z5' },
  { id: '2', name: 'Rohit Enterprises', email: 'rohit@test.com', phone: '9123456780', address: '45 Tech Park, Bangalore', gstin: '29ABCDE1234F1Z5' },
  { id: '3', name: 'Zara Boutique', email: 'zara@test.com', phone: '8887776665', address: '88 Fashion St, Delhi', gstin: '07ABCDE1234F1Z5' },
];

export const ACCOUNTS = {
  SALES: 'Sales Revenue',
  AR: 'Accounts Receivable',
  CASH: 'Cash/Bank',
  INVENTORY: 'Inventory Asset',
  COGS: 'Cost of Goods Sold',
  TAX_PAYABLE: 'GST Output Liability',
  EXPENSE: 'General Expenses'
};
