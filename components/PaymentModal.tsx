import React, { useState } from 'react';
import { Invoice } from '../types';
import { X, Check } from 'lucide-react';

interface PaymentModalProps {
  invoice: Invoice;
  onClose: () => void;
  onSubmit: (amount: number, method: 'Cash' | 'Bank' | 'UPI' | 'Card') => void;
}

const PaymentModal: React.FC<PaymentModalProps> = ({ invoice, onClose, onSubmit }) => {
  const dueAmount = invoice.total - invoice.payments.reduce((sum, p) => sum + p.amount, 0);
  const [amount, setAmount] = useState(dueAmount);
  const [method, setMethod] = useState<'Cash' | 'Bank' | 'UPI' | 'Card'>('Cash');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (amount <= 0 || amount > dueAmount + 1) { // +1 for small rounding diffs
      alert("Invalid Amount");
      return;
    }
    onSubmit(amount, method);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-sm overflow-hidden">
        <div className="bg-blue-600 p-4 flex justify-between items-center text-white">
          <h3 className="font-bold">Record Payment</h3>
          <button onClick={onClose}><X size={20} /></button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="bg-gray-50 p-3 rounded-lg border">
            <div className="text-xs text-gray-500">Invoice #{invoice.number}</div>
            <div className="flex justify-between items-end mt-1">
              <span className="font-medium">Balance Due:</span>
              <span className="text-xl font-bold text-red-600">₹{dueAmount.toFixed(2)}</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Payment Amount</label>
            <input 
              type="number" 
              step="0.01"
              max={dueAmount}
              className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              value={amount}
              onChange={e => setAmount(parseFloat(e.target.value))}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Payment Method</label>
            <div className="grid grid-cols-2 gap-2">
              {['Cash', 'UPI', 'Bank', 'Card'].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMethod(m as any)}
                  className={`p-2 rounded-lg border text-sm font-medium transition-colors
                    ${method === m ? 'bg-blue-50 border-blue-500 text-blue-700' : 'hover:bg-gray-50'}`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <button 
            type="submit"
            className="w-full bg-green-600 text-white py-3 rounded-lg font-bold hover:bg-green-700 flex justify-center items-center"
          >
            <Check size={18} className="mr-2" /> Confirm Payment
          </button>
        </form>
      </div>
    </div>
  );
};

export default PaymentModal;