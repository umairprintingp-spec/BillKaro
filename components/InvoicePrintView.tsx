import React, { useEffect, useState } from 'react';
import { Invoice } from '../types';
import { AppData } from '../services/storage';
import { Download, X, Loader } from 'lucide-react';

interface InvoicePrintViewProps {
  invoice: Invoice;
  organization: AppData['organization'];
  onClose: () => void;
}

const InvoicePrintView: React.FC<InvoicePrintViewProps> = ({ invoice, organization, onClose }) => {
  const paidAmount = invoice.payments.reduce((sum, p) => sum + p.amount, 0);
  const balanceDue = invoice.total - paidAmount;
  const isProfessional = invoice.template !== 'Simple';
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    // Generate QR Code if UPI ID is present and balance > 0
    if (organization.upiId && balanceDue > 0) {
      const timer = setTimeout(() => {
        // @ts-ignore
        if (window.QRious) {
          const upiUrl = `upi://pay?pa=${organization.upiId}&pn=${encodeURIComponent(organization.name)}&tr=${invoice.number}&tn=INV${invoice.number}&am=${balanceDue.toFixed(2)}&cu=INR`;
          // @ts-ignore
          new window.QRious({
            element: document.getElementById('upi-qr'),
            value: upiUrl,
            size: 120,
            level: 'H'
          });
        }
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [organization, balanceDue, invoice.number]);

  const handleDownloadPdf = () => {
    setIsGenerating(true);
    const element = document.getElementById('invoice-content');
    // @ts-ignore
    if (typeof html2pdf === 'undefined') {
        alert('PDF library not loaded. Please try printing using Ctrl+P');
        setIsGenerating(false);
        return;
    }

    const opt = {
      margin:       0,
      filename:     `Invoice-${invoice.number}.pdf`,
      image:        { type: 'jpeg', quality: 0.98 },
      html2canvas:  { scale: 2, useCORS: true },
      jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    // @ts-ignore
    html2pdf().set(opt).from(element).save().then(() => {
        setIsGenerating(false);
    }).catch((err: any) => {
        console.error(err);
        setIsGenerating(false);
        alert('Error generating PDF');
    });
  };

  return (
    <div className="fixed inset-0 z-[100] bg-gray-900 bg-opacity-90 overflow-y-auto print:bg-white print:static print:overflow-visible">
      {/* Top Toolbar */}
      <div className="fixed top-0 left-0 right-0 h-16 bg-gray-900 text-white flex items-center justify-between px-4 md:px-8 z-[110] shadow-md print:hidden">
        <div className="flex items-center">
           <span className="font-bold text-lg mr-2">Preview</span>
           <span className="text-xs bg-gray-700 px-2 py-1 rounded text-gray-300 hidden md:inline">
             {isProfessional ? 'Professional Template' : 'Simple Template'}
           </span>
        </div>
        <div className="flex space-x-3">
          <button 
            onClick={handleDownloadPdf}
            disabled={isGenerating}
            className="flex items-center bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50"
          >
            {isGenerating ? <Loader className="animate-spin mr-2" size={18} /> : <Download size={18} className="mr-2" />}
            {isGenerating ? 'Generating...' : 'Download PDF'}
          </button>
          <button 
            onClick={onClose}
            className="flex items-center bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg font-medium transition-colors"
          >
            <X size={18} className="mr-2" /> Close
          </button>
        </div>
      </div>

      <div className="min-h-screen flex items-start justify-center pt-24 pb-12 print:p-0 print:block">
        <div 
          id="invoice-content"
          className={`
            bg-white shadow-2xl w-[210mm] min-h-[297mm] relative print:shadow-none print:w-full print:h-auto overflow-hidden 
            ${isProfessional ? 'rounded-lg' : ''} print:rounded-none
          `}
        >
          
          {isProfessional ? (
            /* ================= PROFESSIONAL TEMPLATE ================= */
            <>
              {/* Header */}
              <div className="bg-gradient-to-r from-blue-700 to-blue-900 text-white p-10 print:bg-blue-700 print:text-white print:print-color-adjust-exact">
                <div className="flex justify-between items-start">
                  <div className="flex items-center">
                    {organization.logo && (
                      <img src={organization.logo} alt="Logo" className="w-20 h-20 object-contain bg-white rounded-lg p-1 mr-6" />
                    )}
                    <div>
                      <h1 className="text-5xl font-bold tracking-tight mb-2">INVOICE</h1>
                      <p className="text-blue-100 text-lg">#{invoice.number}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <h2 className="text-2xl font-bold">{organization.name}</h2>
                    <p className="text-blue-100 mt-1 whitespace-pre-line text-sm opacity-90">{organization.address}</p>
                    {organization.gstin && (
                        <p className="text-blue-100 text-sm mt-1 opacity-90">GSTIN: {organization.gstin}</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-10">
                {/* Bill Details */}
                <div className="flex justify-between mb-12">
                  <div className="w-1/2">
                    <h3 className="text-gray-500 text-xs font-bold uppercase tracking-wider mb-2">Bill To</h3>
                    <h4 className="text-2xl font-bold text-gray-800">{invoice.customerName}</h4>
                  </div>
                  <div className="w-1/2 text-right space-y-2">
                    <div className="flex justify-end">
                      <div className="text-left w-32">
                        <span className="block text-gray-500 text-xs font-bold uppercase">Date</span>
                        <span className="font-medium text-gray-800">{invoice.date}</span>
                      </div>
                      <div className="text-left w-32 pl-4 border-l">
                        <span className="block text-gray-500 text-xs font-bold uppercase">Due Date</span>
                        <span className="font-medium text-gray-800">{invoice.dueDate}</span>
                      </div>
                    </div>
                    <div className="pt-2">
                      <span className={`inline-block px-4 py-1 rounded-full text-sm font-bold uppercase tracking-wide border-2
                        ${invoice.status === 'Paid' ? 'border-green-600 text-green-700' : 'border-blue-600 text-blue-700'}
                      `}>
                        {invoice.status}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Table */}
                <div className="mb-10">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-gray-100 text-gray-600 text-xs uppercase tracking-wider text-left border-t-2 border-blue-600 print:bg-gray-100 print:print-color-adjust-exact">
                        <th className="py-3 px-4">Item Description</th>
                        <th className="py-3 px-4 text-right">Price</th>
                        <th className="py-3 px-4 text-right">Qty</th>
                        <th className="py-3 px-4 text-right">Tax</th>
                        <th className="py-3 px-4 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="text-gray-700">
                      {invoice.items.map((item, index) => (
                        <tr key={index} className={`border-b ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}>
                          <td className="py-4 px-4 font-medium">{item.productName}</td>
                          <td className="py-4 px-4 text-right">₹{item.unitPrice.toFixed(2)}</td>
                          <td className="py-4 px-4 text-right">{item.quantity}</td>
                          <td className="py-4 px-4 text-right text-gray-500">{item.taxRate}%</td>
                          <td className="py-4 px-4 text-right font-bold text-gray-900">
                            ₹{((item.quantity * item.unitPrice) * (1 + item.taxRate/100)).toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : (
            /* ================= SIMPLE TEMPLATE ================= */
            <div className="p-12 font-serif">
              {/* Header */}
              <div className="border-b-2 border-black pb-8 mb-8 flex justify-between items-start">
                 <div className="flex items-center">
                   {organization.logo && (
                      <img src={organization.logo} alt="Logo" className="w-16 h-16 object-contain mr-4 grayscale" />
                    )}
                   <div>
                     <h1 className="text-4xl font-bold text-black uppercase tracking-wider mb-2">INVOICE</h1>
                     <div className="text-sm space-y-1">
                        <p><span className="font-bold w-20 inline-block">Number:</span> #{invoice.number}</p>
                        <p><span className="font-bold w-20 inline-block">Date:</span> {invoice.date}</p>
                        <p><span className="font-bold w-20 inline-block">Due:</span> {invoice.dueDate}</p>
                     </div>
                   </div>
                 </div>
                 <div className="text-right">
                    <h2 className="text-2xl font-bold mb-2">{organization.name}</h2>
                    <p className="text-sm whitespace-pre-line">{organization.address}</p>
                    <p className="text-sm mt-1 font-bold">GSTIN: {organization.gstin}</p>
                 </div>
              </div>

              {/* Bill To */}
              <div className="mb-8">
                 <h3 className="font-bold border-b border-black pb-1 mb-2 uppercase text-sm">Bill To</h3>
                 <p className="text-xl">{invoice.customerName}</p>
              </div>

              {/* Table */}
              <table className="w-full mb-8 border-collapse">
                <thead>
                  <tr className="border-b-2 border-black text-sm uppercase">
                    <th className="py-2 text-left">Item</th>
                    <th className="py-2 text-right">Price</th>
                    <th className="py-2 text-right">Qty</th>
                    <th className="py-2 text-right">Tax</th>
                    <th className="py-2 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {invoice.items.map((item, index) => (
                    <tr key={index} className="border-b border-gray-300">
                      <td className="py-3">{item.productName}</td>
                      <td className="py-3 text-right">₹{item.unitPrice.toFixed(2)}</td>
                      <td className="py-3 text-right">{item.quantity}</td>
                      <td className="py-3 text-right">{item.taxRate}%</td>
                      <td className="py-3 text-right font-bold">
                        ₹{((item.quantity * item.unitPrice) * (1 + item.taxRate/100)).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* SHARED FOOTER SECTION (QR + TOTALS) */}
          <div className="px-10 pb-10 break-inside-avoid">
            <div className="flex justify-between items-end">
              {/* LEFT SIDE: QR CODE */}
              <div className="w-1/2">
                {organization.upiId && balanceDue > 0 && (
                  <div className={`flex items-start p-4 rounded-lg border w-fit ${isProfessional ? 'bg-gray-50 border-gray-200' : 'bg-white border-black'}`}>
                    <canvas id="upi-qr" className="w-24 h-24 mr-4"></canvas>
                    <div>
                      <p className="font-bold text-gray-800 text-sm mb-1">Scan to Pay</p>
                      <p className="text-xs text-gray-500 mb-2">Use UPI App (GPay, PhonePe, Paytm)</p>
                      <p className="text-xs font-mono px-2 py-1 rounded border border-gray-200">{organization.upiId}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* RIGHT SIDE: TOTALS */}
              <div className={`w-80 p-6 rounded-lg ${isProfessional ? 'bg-gray-50' : 'border border-gray-200'}`}>
                <div className="flex justify-between mb-3 text-gray-600">
                  <span>Subtotal</span>
                  <span>₹{invoice.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between mb-3 text-gray-600">
                  <span>Tax Total</span>
                  <span>₹{invoice.taxTotal.toFixed(2)}</span>
                </div>
                
                <div className="h-px bg-gray-300 my-4"></div>
                
                <div className={`flex justify-between text-xl font-bold ${isProfessional ? 'text-blue-900' : 'text-black'}`}>
                  <span>Grand Total</span>
                  <span>₹{invoice.total.toFixed(2)}</span>
                </div>

                {paidAmount > 0 && (
                  <div className="flex justify-between text-green-600 font-bold mt-2 text-sm">
                    <span>Amount Paid</span>
                    <span>- ₹{paidAmount.toFixed(2)}</span>
                  </div>
                )}
                
                {balanceDue > 0 && (
                  <div className="flex justify-between text-red-600 font-bold mt-2 border-t border-gray-200 pt-2">
                    <span>Balance Due</span>
                    <span>₹{balanceDue.toFixed(2)}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Bottom Footer */}
          <div className={`
             absolute bottom-0 left-0 right-0 p-8 text-center text-sm print:relative print:mt-10
             ${isProfessional ? 'bg-gray-100 text-gray-500' : 'border-t border-black text-black'}
          `}>
            <p className="font-semibold">Terms & Conditions</p>
            <p className="mb-4">Payment is due within 30 days.</p>
            <p>Thank you for your business!</p>
          </div>

        </div>
      </div>
    </div>
  );
};

export default InvoicePrintView;