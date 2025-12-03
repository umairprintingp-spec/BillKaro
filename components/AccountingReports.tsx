import React from 'react';
import { AppData } from '../services/storage';

const AccountingReports: React.FC<{ data: AppData }> = ({ data }) => {
  const trialBalance = React.useMemo(() => {
    const balances: Record<string, number> = {};
    data.journal.forEach(entry => {
      entry.debits.forEach(d => {
        balances[d.account] = (balances[d.account] || 0) + d.amount;
      });
      entry.credits.forEach(c => {
        // In Trial balance, credits are usually negative or separated. 
        // Here we track net debit balance for simplicity.
        balances[c.account] = (balances[c.account] || 0) - c.amount;
      });
    });
    return balances;
  }, [data.journal]);

  return (
    <div className="space-y-8">
      {/* Trial Balance */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Trial Balance</h3>
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="p-3 text-left">Account</th>
              <th className="p-3 text-right">Debit</th>
              <th className="p-3 text-right">Credit</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {Object.entries(trialBalance).map(([account, balance]: [string, number]) => (
              <tr key={account}>
                <td className="p-3">{account}</td>
                <td className="p-3 text-right text-gray-700">{balance > 0 ? `₹${balance.toFixed(2)}` : '-'}</td>
                <td className="p-3 text-right text-gray-700">{balance < 0 ? `₹${Math.abs(balance).toFixed(2)}` : '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Journal */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Journal Entries</h3>
        <div className="overflow-x-auto max-h-96 overflow-y-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b sticky top-0">
              <tr>
                <th className="p-3 text-left">Date</th>
                <th className="p-3 text-left">Description</th>
                <th className="p-3 text-left">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {data.journal.map(entry => (
                <tr key={entry.id}>
                  <td className="p-3 whitespace-nowrap text-gray-500">{new Date(entry.date).toLocaleDateString()}</td>
                  <td className="p-3 font-medium">{entry.description}</td>
                  <td className="p-3">
                    {entry.debits.map((d, i) => (
                      <div key={`d-${i}`} className="text-gray-600">Dr {d.account}: ₹{d.amount}</div>
                    ))}
                    {entry.credits.map((c, i) => (
                      <div key={`c-${i}`} className="text-gray-400 pl-4">Cr {c.account}: ₹{c.amount}</div>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AccountingReports;