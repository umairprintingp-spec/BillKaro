
import React from 'react';
import { ViewState, User } from '../types';
import { 
  LayoutDashboard, 
  FileText, 
  Users, 
  Package, 
  PieChart, 
  ScanLine, 
  Settings,
  PlusCircle,
  LogOut
} from 'lucide-react';

interface SidebarProps {
  currentView: ViewState;
  onChangeView: (view: ViewState) => void;
  isOpen: boolean;
  onClose: () => void;
  user: User;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, onChangeView, isOpen, onClose, user, onLogout }) => {
  const menuItems = [
    { id: 'DASHBOARD', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'INVOICES', label: 'Invoices', icon: FileText },
    { id: 'CREATE_INVOICE', label: 'New Invoice', icon: PlusCircle },
    { id: 'CUSTOMERS', label: 'Customers', icon: Users },
    { id: 'INVENTORY', label: 'Inventory', icon: Package },
    { id: 'REPORTS', label: 'Accounting', icon: PieChart },
    { id: 'OCR', label: 'Scan Bill', icon: ScanLine },
    { id: 'SETTINGS', label: 'Settings', icon: Settings },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-20 bg-black bg-opacity-50 md:hidden print:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-30 w-64 bg-slate-900 text-white transform transition-transform duration-300 ease-in-out flex flex-col print:hidden
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        md:relative md:translate-x-0
      `}>
        <div className="flex flex-col items-center justify-center h-20 border-b border-slate-800">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-teal-400 bg-clip-text text-transparent">
            BillKaro
          </h1>
          <span className="text-xs text-slate-500 mt-1">Hello, {user.name}</span>
        </div>
        
        <nav className="flex-1 mt-4 px-2 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onChangeView(item.id as ViewState);
                  if (window.innerWidth < 768) onClose();
                }}
                className={`
                  w-full flex items-center px-4 py-3 mb-1 rounded-lg transition-colors
                  ${active ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}
                `}
              >
                <Icon className="w-5 h-5 mr-3" />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button 
            onClick={onLogout}
            className="w-full flex items-center px-4 py-2 text-red-400 hover:bg-slate-800 hover:text-red-300 rounded-lg transition-colors"
          >
            <LogOut className="w-5 h-5 mr-3" />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </div>
    </>
  );
};

export default Sidebar;