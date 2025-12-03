
import React, { useMemo } from 'react';
import { AppData } from '../services/storage';
import { User } from '../types';
import { DollarSign, AlertCircle, ShoppingCart, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

interface DashboardProps {
  data: AppData;
  currentUser: User;
}

const Dashboard: React.FC<DashboardProps> = ({ data, currentUser }) => {
  const stats = useMemo(() => {
    // Filter invoices based on role
    // If OWNER: Show all. If ACCOUNTANT: Show only created by them.
    const relevantInvoices = currentUser.role === 'OWNER' 
      ? data.invoices 
      : data.invoices.filter(i => i.createdBy === currentUser.id);

    const totalSales = relevantInvoices
      .filter(i => i.status !== 'Draft')
      .reduce((sum, inv) => sum + inv.total, 0);

    const outstanding = relevantInvoices
      .filter(i => i.status === 'Sent' || i.status === 'Overdue')
      .reduce((sum, inv) => {
         const paid = inv.payments.reduce((p, c) => p + c.amount, 0);
         return sum + (inv.total - paid);
      }, 0);

    const lowStockCount = data.products.filter(p => p.stock <= p.minStock).length;

    // Last 7 days sales
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return d.toISOString().split('T')[0];
    });

    const chartData = last7Days.map(date => {
      const daySales = relevantInvoices
        .filter(i => i.date.startsWith(date) && i.status !== 'Draft')
        .reduce((sum, i) => sum + i.total, 0);
      return {
        date: new Date(date).toLocaleDateString('en-US', { weekday: 'short' }),
        sales: daySales
      };
    });

    return { totalSales, outstanding, lowStockCount, chartData, invoiceCount: relevantInvoices.length };
  }, [data, currentUser]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">
          {currentUser.role === 'OWNER' ? 'Business Overview' : 'My Performance'}
        </h2>
        <span className="text-sm bg-blue-50 text-blue-600 px-3 py-1 rounded-full font-medium">
          {currentUser.role}
        </span>
      </div>
      
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 font-medium">Total Sales</p>
              <h3 className="text-2xl font-bold text-gray-900">₹{stats.totalSales.toLocaleString()}</h3>
            </div>
            <div className="p-3 bg-green-100 rounded-full text-green-600">
              <TrendingUp size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 font-medium">Outstanding</p>
              <h3 className="text-2xl font-bold text-orange-600">₹{stats.outstanding.toLocaleString()}</h3>
            </div>
            <div className="p-3 bg-orange-100 rounded-full text-orange-600">
              <DollarSign size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 font-medium">Low Stock Items</p>
              <h3 className="text-2xl font-bold text-red-600">{stats.lowStockCount}</h3>
            </div>
            <div className="p-3 bg-red-100 rounded-full text-red-600">
              <AlertCircle size={24} />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 font-medium">Invoices Generated</p>
              <h3 className="text-2xl font-bold text-blue-600">{stats.invoiceCount}</h3>
            </div>
            <div className="p-3 bg-blue-100 rounded-full text-blue-600">
              <ShoppingCart size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold mb-4 text-gray-800">Weekly Sales Trend</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats.chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#6B7280'}} />
              <YAxis axisLine={false} tickLine={false} tick={{fill: '#6B7280'}} />
              <Tooltip 
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} 
                formatter={(value: number) => [`₹${value}`, 'Sales']}
              />
              <Bar dataKey="sales" fill="#3B82F6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
