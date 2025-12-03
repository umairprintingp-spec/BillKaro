import React, { useState } from 'react';
import { AppData } from '../services/storage';
import { Save, Building, QrCode, Image as ImageIcon } from 'lucide-react';

interface SettingsProps {
  data: AppData;
  onSave: (newData: AppData) => void;
}

const Settings: React.FC<SettingsProps> = ({ data, onSave }) => {
  const [formData, setFormData] = useState(data.organization);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (ev.target?.result) {
          setFormData({ ...formData, logo: ev.target.result as string });
        }
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...data,
      organization: formData
    });
    alert('Settings saved successfully!');
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h2 className="text-2xl font-bold text-gray-800 flex items-center">
        <Building className="mr-3" /> Business Settings
      </h2>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="flex items-start space-x-6">
             {/* Logo Upload */}
             <div className="flex-shrink-0">
               <label className="block text-sm font-medium text-gray-700 mb-2">Company Logo</label>
               <div className="w-32 h-32 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 overflow-hidden relative">
                 {formData.logo ? (
                   <img src={formData.logo} alt="Logo" className="w-full h-full object-contain" />
                 ) : (
                   <div className="text-center p-2">
                     <ImageIcon className="w-8 h-8 text-gray-400 mx-auto" />
                     <span className="text-xs text-gray-500 mt-1 block">Upload</span>
                   </div>
                 )}
                 <input 
                   type="file" 
                   accept="image/*"
                   className="absolute inset-0 opacity-0 cursor-pointer"
                   onChange={handleLogoUpload}
                 />
               </div>
               {formData.logo && (
                 <button 
                  type="button"
                  onClick={() => setFormData({...formData, logo: ''})}
                  className="text-xs text-red-500 mt-2 hover:underline w-full text-center"
                 >
                   Remove Logo
                 </button>
               )}
             </div>

             {/* Main Fields */}
             <div className="flex-1 grid grid-cols-1 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Business Name</label>
                  <input
                    required
                    type="text"
                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">GSTIN</label>
                  <input
                    type="text"
                    className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                    value={formData.gstin}
                    onChange={e => setFormData({ ...formData, gstin: e.target.value })}
                  />
                </div>
             </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
            <textarea
              required
              rows={3}
              className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              value={formData.address}
              onChange={e => setFormData({ ...formData, address: e.target.value })}
            />
          </div>

          <div className="border-t pt-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
              <QrCode className="mr-2 text-blue-600" /> Payment Settings (UPI)
            </h3>
            <div className="bg-blue-50 p-4 rounded-lg mb-4 text-sm text-blue-800">
              Add your UPI ID here (e.g., <strong>yourname@oksbi</strong>). A dynamic QR code will be automatically added to your invoices so customers can pay instantly by scanning.
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">UPI ID (VPA)</label>
              <input
                type="text"
                placeholder="e.g. 9876543210@paytm"
                className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
                value={formData.upiId || ''}
                onChange={e => setFormData({ ...formData, upiId: e.target.value })}
              />
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <button
              type="submit"
              className="flex items-center px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow-md transition-all"
            >
              <Save size={20} className="mr-2" /> Save Settings
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Settings;