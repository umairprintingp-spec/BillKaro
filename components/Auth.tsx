
import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { AppData, generateId, saveStore } from '../services/storage';
import { Lock, User as UserIcon, LogIn, UserPlus } from 'lucide-react';

interface AuthProps {
  data: AppData;
  onLogin: (user: User) => void;
  onUpdateData: (newData: AppData) => void;
}

const Auth: React.FC<AuthProps> = ({ data, onLogin, onUpdateData }) => {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (isRegister) {
      if (data.users.find(u => u.username === username)) {
        setError('Username already exists');
        return;
      }
      
      const newUser: User = {
        id: generateId(),
        username,
        passwordHash: password, // In production, use real hashing
        role: 'ACCOUNTANT', // Default role
        name: fullName
      };

      const newData = { ...data, users: [...data.users, newUser] };
      onUpdateData(newData);
      saveStore(newData);
      onLogin(newUser);
    } else {
      const user = data.users.find(u => u.username === username && u.passwordHash === password);
      if (user) {
        onLogin(user);
      } else {
        setError('Invalid credentials');
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-extrabold bg-gradient-to-r from-blue-600 to-teal-500 bg-clip-text text-transparent mb-2">
            BillKaro
          </h1>
          <p className="text-gray-500">{isRegister ? 'Create an account' : 'Smart Accounting for Everyone'}</p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  required
                  className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  placeholder="John Doe"
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
            <div className="relative">
              <UserIcon className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
              <input
                type="text"
                required
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                placeholder="username"
                value={username}
                onChange={e => setUsername(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
              <input
                type="password"
                required
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center font-medium"
          >
            {isRegister ? (
              <>
                <UserPlus className="w-5 h-5 mr-2" /> Register
              </>
            ) : (
              <>
                <LogIn className="w-5 h-5 mr-2" /> Login
              </>
            )}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            onClick={() => {
              setIsRegister(!isRegister);
              setError('');
              setUsername('');
              setPassword('');
            }}
            className="text-sm text-blue-600 hover:underline"
          >
            {isRegister ? 'Already have an account? Login' : "Don't have an account? Register"}
          </button>
        </div>
        
        {!isRegister && (
           <div className="mt-4 text-center text-xs text-gray-400">
             Default: admin / admin123
           </div>
        )}
      </div>
    </div>
  );
};

export default Auth;