import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import InvoiceForm from './components/InvoiceForm';
import AccountingReports from './components/AccountingReports';
import OCRScanner from './components/OCRScanner';
import Auth from './components/Auth';
import PaymentModal from './components/PaymentModal';
import CustomerForm from './components/CustomerForm';
import ProductForm from './components/ProductForm';
import InvoicePrintView from './components/InvoicePrintView';
import Settings from './components/Settings';

import { getStore, saveStore, AppData, addJournalEntry, processPayment } from './services/storage';
import { ViewState, User, Invoice } from './types';
import { Menu, Search, Download, Trash2, Printer, Plus, CreditCard, X } from 'lucide-react';
import { ACCOUNTS } from './constants';

const App: React.FC = () => {
  const [data, setData] = useState<AppData>(getStore());
  const [user, setUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<ViewState>('DASHBOARD');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  // Modals state
  const [payModalInvoice, setPayModalInvoice] = useState<Invoice | null>(null);
  const [showQuickCustomer, setShowQuickCustomer] = useState(false);
  const [showQuickProduct, setShowQuickProduct] = useState(false);
  const [printingInvoice, setPrintingInvoice] = useState<Invoice | null>(null);
  
  // Persist State
  useEffect(() => {
    saveStore(data);
  }, [data]);

  const updateData = (newData: AppData) => {
    setData(newData);
  };

  const handlePrintInvoice = (invoiceId: string) => {
    const inv = data.invoices.find(i => i.id === invoiceId);
    if (inv) {
      setPrintingInvoice(inv);
    }
  };

  const handleDeleteInvoice = (id: string) => {
    if (!confirm("Are you sure?")) return;
    const newData = { ...data, invoices: data.invoices.filter(i => i.id !== id) };
    updateData(newData);
  };

  // Payment Logic
  const handlePaymentSubmit = (amount: number, method: 'Cash' | 'Bank' | 'UPI' | 'Card') => {
    if (!payModalInvoice || !user) return;
    
    const newData = processPayment(data, payModalInvoice.id, amount, method, user.id);
    updateData(newData);
    setPayModalInvoice(null);
  };

  // Process OCR Result
  const handleOCRResult = (text: string) => {
    const amountMatch = text.match(/Total[\s:]*([\d,]+\.?\d*)/i);
    const amount = amountMatch ? parseFloat(amountMatch[1].replace(/,/g, '')) : 0;
    
    if (amount > 0) {
      if(confirm(`Detected Bill amount: ₹${amount}. Record as Expense?`)) {
        const newData = { ...data };
        addJournalEntry(
          newData,
          'Expense from Scanned Bill',
          [{ account: ACCOUNTS.EXPENSE, amount }],
          [{ account: ACCOUNTS.CASH, amount }]
        );
        updateData(newData);
        alert("Expense recorded!");
        setCurrentView('REPORTS');
      }
    } else {
      alert("Could not detect total amount automatically. Text copied to console.");
      console.log(text);
    }
  };

  // Auth Guard
  if (!user) {
    return <Auth data={data} onLogin={setUser} onUpdateData={updateData} />;
  }

  // Print Overlay
  if (printingInvoice) {
    return (
      <InvoicePrintView 
        invoice={printingInvoice} 
        organization={data.organization} 
        onClose={() => setPrintingInvoice(null)} 
      />
    );
  }

  const renderContent = () => {
    switch (currentView) {
      case 'DASHBOARD':
        return <Dashboard data={data} currentUser={user} />;
      case 'CREATE_INVOICE':
        return (
          <InvoiceForm 
            data={data} 
            user={user}
            onSave={(d) => { updateData(d); setCurrentView('INVOICES'); }} 
            onCancel={() => setCurrentView('INVOICES')}
            onQuickAddCustomer={() => setShowQuickCustomer(true)}
            onQuickAddProduct={() => setShowQuickProduct(true)}
          />
        );
      case 'ADD_CUSTOMER':
        return (
           <CustomerForm 
             onSave={(customer) => {
               updateData({ ...data, customers: [...data.customers, customer] });
               setCurrentView('CUSTOMERS');
             }}
             onCancel={() => setCurrentView('CUSTOMERS')}
           />
        );
      case 'ADD_PRODUCT':
        return (
          <ProductForm 
            onSave={(product) => {
               updateData({ ...data, products: [...data.products, product] });
               setCurrentView('INVENTORY');
            }}
            onCancel={() => setCurrentView('INVENTORY')}
          />
        );
      case 'INVOICES':
        return (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
             <div className="p-6 border-b flex justify-between items-center">
                <h2 className="text-xl font-bold">Invoices</h2>
                <button 
                  onClick={() => setCurrentView('CREATE_INVOICE')}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 flex items-center"
                >
                  <Plus size={16} className="mr-2" /> New Invoice
                </button>
             </div>
             <div className="overflow-x-auto">
               <table className="w-full text-sm text-left">
                 <thead className="bg-gray-50 text-gray-500 uppercase">
                   <tr>
                     <th className="p-4">Number</th>
                     <th className="p-4">Customer</th>
                     <th className="p-4">Date</th>
                     <th className="p-4">Total</th>
                     <th className="p-4">Paid</th>
                     <th className="p-4">Status</th>
                     <th className="p-4 text-right">Actions</th>
                   </tr>
                 </thead>
                 <tbody className="divide-y">
                   {data.invoices.map(inv => {
                     const paidAmount = inv.payments.reduce((s, p) => s + p.amount, 0);
                     return (
                     <tr key={inv.id} className="hover:bg-gray-50">
                       <td className="p-4 font-medium">{inv.number}</td>
                       <td className="p-4">{inv.customerName}</td>
                       <td className="p-4">{inv.date}</td>
                       <td className="p-4 font-bold">₹{inv.total.toFixed(2)}</td>
                       <td className="p-4 text-green-600">₹{paidAmount.toFixed(2)}</td>
                       <td className="p-4">
                         <span className={`px-2 py-1 rounded-full text-xs font-semibold
                           ${inv.status === 'Paid' ? 'bg-green-100 text-green-800' : 
                             inv.status === 'Sent' ? 'bg-blue-100 text-blue-800' : 
                             inv.status === 'Partially Paid' ? 'bg-orange-100 text-orange-800' :
                             'bg-gray-100 text-gray-800'}`}>
                           {inv.status}
                         </span>
                       </td>
                       <td className="p-4 text-right space-x-2 flex justify-end">
                         {inv.status !== 'Paid' && (
                           <button className="text-blue-600 hover:bg-blue-50 p-1 rounded" title="Record Payment" onClick={() => setPayModalInvoice(inv)}>
                              <CreditCard size={16} />
                           </button>
                         )}
                         <button className="text-gray-500 hover:text-blue-600 p-1 rounded" title="Print/Download PDF" onClick={() => handlePrintInvoice(inv.id)}>
                            <Printer size={16} />
                         </button>
                         <button className="text-gray-500 hover:text-red-600 p-1 rounded" title="Delete" onClick={() => handleDeleteInvoice(inv.id)}>
                            <Trash2 size={16} />
                         </button>
                       </td>
                     </tr>
                   )})}
                 </tbody>
               </table>
               {data.invoices.length === 0 && (
                 <div className="p-8 text-center text-gray-500">No invoices found.</div>
               )}
             </div>
          </div>
        );
      case 'REPORTS':
        return <AccountingReports data={data} />;
      case 'OCR':
        return <OCRScanner onScanComplete={handleOCRResult} />;
      case 'CUSTOMERS':
        return (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
             <div className="p-6 border-b flex justify-between items-center">
                <h2 className="text-xl font-bold">Customers</h2>
                <button 
                  onClick={() => setCurrentView('ADD_CUSTOMER')}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 flex items-center"
                >
                  <Plus size={16} className="mr-2" /> Add Customer
                </button>
             </div>
             <table className="w-full text-sm text-left">
               <thead className="bg-gray-50 uppercase text-xs text-gray-500">
                 <tr>
                   <th className="p-4">Name</th>
                   <th className="p-4">Phone</th>
                   <th className="p-4">GSTIN</th>
                   <th className="p-4">Location</th>
                 </tr>
               </thead>
               <tbody className="divide-y">
                 {data.customers.map(c => (
                   <tr key={c.id}>
                     <td className="p-4 font-medium">{c.name}</td>
                     <td className="p-4">{c.phone}</td>
                     <td className="p-4">{c.gstin || '-'}</td>
                     <td className="p-4 truncate max-w-xs">{c.address}</td>
                   </tr>
                 ))}
               </tbody>
             </table>
          </div>
        );
      case 'INVENTORY':
        return (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
             <div className="p-6 border-b flex justify-between items-center">
                <h2 className="text-xl font-bold">Inventory</h2>
                <button 
                  onClick={() => setCurrentView('ADD_PRODUCT')}
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700 flex items-center"
                >
                  <Plus size={16} className="mr-2" /> Add Product
                </button>
             </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-50 uppercase text-xs text-gray-500">
                  <tr>
                    <th className="p-3">Item</th>
                    <th className="p-3">SKU</th>
                    <th className="p-3">Stock</th>
                    <th className="p-3">Price</th>
                    <th className="p-3">Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {data.products.map(p => (
                    <tr key={p.id}>
                      <td className="p-3 font-medium">{p.name}</td>
                      <td className="p-3 text-gray-500">{p.sku}</td>
                      <td className={`p-3 ${p.stock <= p.minStock ? 'text-red-600 font-bold' : ''}`}>
                        {p.stock} units
                      </td>
                      <td className="p-3">₹{p.price}</td>
                      <td className="p-3 text-gray-500">₹{(p.stock * p.price).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      case 'SETTINGS':
        return <Settings data={data} onSave={updateData} />;
      default:
        return <div className="p-6">Feature coming soon.</div>;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 text-gray-900 overflow-hidden font-sans">
      <Sidebar 
        currentView={currentView} 
        onChangeView={setCurrentView}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        user={user}
        onLogout={() => setUser(null)}
      />

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b flex items-center justify-between px-4 md:px-6 z-10 print:hidden">
          <button 
            className="md:hidden p-2 text-gray-600"
            onClick={() => setIsSidebarOpen(true)}
          >
            <Menu size={24} />
          </button>
          
          <div className="flex items-center bg-gray-100 rounded-lg px-3 py-2 w-full max-w-md mx-4 hidden md:flex">
            <Search className="text-gray-400 w-5 h-5 mr-2" />
            <input 
              type="text" 
              placeholder="Search invoices, customers..." 
              className="bg-transparent border-none focus:outline-none w-full text-sm"
            />
          </div>

          <div className="flex items-center space-x-3">
             <button 
                onClick={() => {
                  const blob = new Blob([JSON.stringify(data)], {type: 'application/json'});
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `backup-${Date.now()}.json`;
                  a.click();
                }}
                className="p-2 text-gray-500 hover:text-blue-600 transition-colors"
                title="Backup Data"
              >
               <Download size={20} />
             </button>
             <div className="flex items-center space-x-2 bg-blue-50 px-3 py-1.5 rounded-full">
               <div className="w-6 h-6 rounded-full bg-blue-200 flex items-center justify-center text-blue-700 font-bold text-xs">
                 {user.name.charAt(0)}
               </div>
               <span className="text-sm font-medium text-blue-900 hidden sm:block">{user.name}</span>
             </div>
          </div>
        </header>

        {/* Main Scrollable Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 print:p-0">
          <div className="max-w-7xl mx-auto print:max-w-none print:mx-0">
            {renderContent()}
          </div>
        </main>
      </div>

      {/* MODALS */}
      
      {payModalInvoice && (
        <PaymentModal 
          invoice={payModalInvoice}
          onClose={() => setPayModalInvoice(null)}
          onSubmit={handlePaymentSubmit}
        />
      )}

      {showQuickCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="w-full max-w-2xl bg-white rounded-xl shadow-2xl relative">
            <CustomerForm 
              onSave={(customer) => {
                updateData({ ...data, customers: [...data.customers, customer] });
                setShowQuickCustomer(false);
              }}
              onCancel={() => setShowQuickCustomer(false)}
            />
          </div>
        </div>
      )}

      {showQuickProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
           <div className="w-full max-w-2xl bg-white rounded-xl shadow-2xl relative">
            <ProductForm 
              onSave={(product) => {
                updateData({ ...data, products: [...data.products, product] });
                setShowQuickProduct(false);
              }}
              onCancel={() => setShowQuickProduct(false)}
            />
          </div>
        </div>
      )}

    </div>
  );
};

export default App;