
import React, { useState } from 'react';
import { AppData, generateId, addJournalEntry } from '../services/storage';
import { Invoice, InvoiceItem, User } from '../types';
import { TAX_RATES, ACCOUNTS } from '../constants';
import { Trash2, Plus, Save, UserPlus, PackagePlus, LayoutTemplate } from 'lucide-react';

interface InvoiceFormProps {
  data: AppData;
  user: User;
  onSave: (newData: AppData) => void;
  onCancel: () => void;
  onQuickAddCustomer: () => void;
  onQuickAddProduct: () => void;
}

const InvoiceForm: React.FC<InvoiceFormProps> = ({ 
  data, 
  user,
  onSave, 
  onCancel,
  onQuickAddCustomer,
  onQuickAddProduct
}) => {
  const [customerId, setCustomerId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [template, setTemplate] = useState<'Simple' | 'Professional'>('Professional');
  const [items, setItems] = useState<InvoiceItem[]>([]);
  
  // Totals
  const subtotal = items.reduce((acc, item) => acc + (item.quantity * item.unitPrice), 0);
  const taxTotal = items.reduce((acc, item) => acc + (item.quantity * item.unitPrice * (item.taxRate / 100)), 0);
  const total = subtotal + taxTotal;

  const handleAddItem = () => {
    if (data.products.length === 0) {
      if(confirm('No products available. Add one now?')) {
        onQuickAddProduct();
      }
      return;
    }
    const p = data.products[0];
    setItems([...items, {
      id: generateId(),
      productId: p.id,
      productName: p.name,
      quantity: 1,
      unitPrice: p.price,
      taxRate: 18
    }]);
  };

  const handleUpdateItem = (index: number, field: keyof InvoiceItem, value: any) => {
    const newItems = [...items];
    const item = newItems[index];
    
    if (field === 'productId') {
      const product = data.products.find(p => p.id === value);
      if (product) {
        item.productId = product.id;
        item.productName = product.name;
        item.unitPrice = product.price;
      }
    } else {
      (item as any)[field] = value;
    }
    setItems(newItems);
  };

  const handleRemoveItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    if (!customerId || items.length === 0) return alert('Please select a customer and at least one item.');

    const customer = data.customers.find(c => c.id === customerId);
    if (!customer) return;

    // 1. Create Invoice
    const invoiceId = generateId();
    const invoiceNumber = `INV-${Date.now().toString().slice(-6)}`;
    
    const invoice: Invoice = {
      id: invoiceId,
      number: invoiceNumber,
      customerId,
      customerName: customer.name,
      date,
      dueDate: date, 
      items,
      subtotal,
      taxTotal,
      total,
      status: 'Sent', 
      payments: [],
      createdBy: user.id,
      createdByName: user.name,
      template
    };

    let newData = { ...data };
    newData.invoices.unshift(invoice);
    
    // 2. Inventory Deduction
    items.forEach(item => {
      const pIndex = newData.products.findIndex(p => p.id === item.productId);
      if (pIndex > -1) {
        newData.products[pIndex].stock -= item.quantity;
      }
    });

    // 3. Accounting: Invoice Journal
    addJournalEntry(
      newData,
      `Invoice #${invoice.number} generated for ${customer.name}`,
      [{ account: ACCOUNTS.AR, amount: total }],
      [
        { account: ACCOUNTS.SALES, amount: subtotal },
        { account: ACCOUNTS.TAX_PAYABLE, amount: taxTotal }
      ]
    );

    onSave(newData);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">New Invoice</h2>
        <button onClick={onCancel} className="text-gray-500 hover:text-gray-700">Cancel</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Customer</label>
          <div className="flex space-x-2">
            <select 
              className="flex-1 p-2 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-blue-500"
              value={customerId}
              onChange={e => setCustomerId(e.target.value)}
            >
              <option value="">Select Customer</option>
              {data.customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <button 
              onClick={onQuickAddCustomer}
              className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200"
              title="Add New Customer"
            >
              <UserPlus size={20} />
            </button>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
          <input 
            type="date" 
            className="w-full p-2 border rounded-lg bg-gray-50"
            value={date}
            onChange={e => setDate(e.target.value)}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Template Style</label>
          <div className="relative">
            <LayoutTemplate className="absolute left-3 top-2.5 text-gray-400 w-5 h-5" />
            <select 
              className="w-full pl-10 p-2 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-blue-500"
              value={template}
              onChange={e => setTemplate(e.target.value as any)}
            >
              <option value="Professional">Professional (Color)</option>
              <option value="Simple">Simple (B&W)</option>
            </select>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto mb-6">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b bg-gray-50 text-xs uppercase text-gray-500">
              <th className="p-3">Product</th>
              <th className="p-3 w-24">Qty</th>
              <th className="p-3 w-32">Price</th>
              <th className="p-3 w-24">Tax %</th>
              <th className="p-3 w-32">Total</th>
              <th className="p-3 w-10"></th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {items.map((item, idx) => (
              <tr key={item.id}>
                <td className="p-3">
                  <select 
                    className="w-full p-1 border rounded bg-white"
                    value={item.productId}
                    onChange={e => handleUpdateItem(idx, 'productId', e.target.value)}
                  >
                    {data.products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </td>
                <td className="p-3">
                  <input 
                    type="number" min="1"
                    className="w-full p-1 border rounded"
                    value={item.quantity}
                    onChange={e => handleUpdateItem(idx, 'quantity', parseInt(e.target.value))}
                  />
                </td>
                <td className="p-3">
                  <input 
                    type="number"
                    className="w-full p-1 border rounded"
                    value={item.unitPrice}
                    onChange={e => handleUpdateItem(idx, 'unitPrice', parseFloat(e.target.value))}
                  />
                </td>
                <td className="p-3">
                  <select 
                    className="w-full p-1 border rounded"
                    value={item.taxRate}
                    onChange={e => handleUpdateItem(idx, 'taxRate', parseFloat(e.target.value))}
                  >
                    {TAX_RATES.map(r => <option key={r} value={r}>{r}%</option>)}
                  </select>
                </td>
                <td className="p-3 font-medium text-gray-700">
                  ₹{((item.quantity * item.unitPrice) * (1 + item.taxRate/100)).toFixed(2)}
                </td>
                <td className="p-3 text-center">
                  <button onClick={() => handleRemoveItem(idx)} className="text-red-500 hover:text-red-700">
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex justify-between items-center mb-8">
        <button 
          onClick={handleAddItem}
          className="flex items-center px-4 py-2 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
        >
          <Plus size={18} className="mr-2" /> Add Item
        </button>
        <button 
          onClick={onQuickAddProduct}
          className="flex items-center px-4 py-2 text-gray-600 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors text-sm"
        >
          <PackagePlus size={18} className="mr-2" /> New Product
        </button>
      </div>

      <div className="flex flex-col items-end border-t pt-6">
        <div className="w-full md:w-1/3 space-y-3">
          <div className="flex justify-between text-gray-600">
            <span>Subtotal</span>
            <span>₹{subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-gray-600">
            <span>Tax Total</span>
            <span>₹{taxTotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-xl font-bold text-gray-900 border-t pt-3">
            <span>Total</span>
            <span>₹{total.toFixed(2)}</span>
          </div>
          
          <button 
            onClick={handleSubmit}
            className="w-full mt-4 flex items-center justify-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow-md transition-all"
          >
            <Save size={20} className="mr-2" /> Generate Invoice
          </button>
        </div>
      </div>
    </div>
  );
};

export default InvoiceForm;
