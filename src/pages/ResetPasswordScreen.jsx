import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { resetPasswordDirect } from '../services/api';
import { Lock, Eye, EyeOff, ChevronLeft, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';

export default function ResetPasswordScreen() {
  const [searchParams] = useSearchParams();
  const initialEmail = searchParams.get('email') || '';

  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      setError('Please enter your email.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setIsLoading(true);
    setError('');
    setSuccessMsg('');
    
    const res = await resetPasswordDirect(email, password);
    setIsLoading(false);

    if (res.status === 'success') {
      setSuccessMsg(res.message || 'Password reset successful.');
      setTimeout(() => {
        navigate('/login');
      }, 1500);
    } else {
      setError(res.message || 'Email not found.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-teal-50 flex flex-col p-6">
      <div className="max-w-md w-full mx-auto flex-1 flex flex-col justify-center">
        <button 
          onClick={() => navigate('/login')}
          className="mb-8 w-fit bg-white/50 p-3 rounded-2xl text-gray-400 hover:text-blue-600 transition-colors"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        <div className="space-y-3 mb-8">
          <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-100">
            <Lock className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tight">Password Reset</h1>
          <p className="text-gray-500 text-sm font-medium">Enter your email and new password to reset your credentials.</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-100 p-4 rounded-2xl mb-6 flex items-center gap-2 text-red-600 text-xs font-bold uppercase">
             <AlertCircle className="w-4 h-4 shrink-0" /> {error}
          </div>
        )}

        {successMsg && (
          <div className="bg-green-50 border border-green-100 p-4 rounded-2xl mb-6 flex items-center gap-2 text-green-700 text-xs font-bold uppercase">
             <CheckCircle2 className="w-4 h-4 shrink-0" /> {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-4">Email Address</label>
            <input 
              type="email" 
              placeholder="e.g. name@example.com" required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading || !!successMsg}
              className="w-full bg-white border border-gray-100 rounded-2xl p-4 text-sm font-bold shadow-sm outline-none focus:ring-2 focus:ring-blue-400 transition-all"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-4">New Password</label>
            <div className="relative">
              <input 
                type={showPassword ? 'text' : 'password'} 
                placeholder="Choose a strong password" required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading || !!successMsg}
                className="w-full bg-white border border-gray-100 rounded-2xl p-4 text-sm font-bold shadow-sm outline-none focus:ring-2 focus:ring-blue-400 transition-all pr-14"
              />
              <button 
                type="button" 
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-300"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-4">Confirm Password</label>
            <input 
              type={showPassword ? 'text' : 'password'} 
              placeholder="Confirm your new password" required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={isLoading || !!successMsg}
              className="w-full bg-white border border-gray-100 rounded-2xl p-4 text-sm font-bold shadow-sm outline-none focus:ring-2 focus:ring-blue-400 transition-all"
            />
          </div>

          <button 
            type="submit" 
            disabled={isLoading || !email || !password || !confirmPassword || !!successMsg}
            className="w-full bg-blue-600 text-white font-black py-5 rounded-3xl shadow-xl shadow-blue-100 active:scale-[0.98] transition-all disabled:opacity-50 uppercase tracking-widest text-xs mt-4"
          >
            {isLoading ? <RefreshCw className="w-5 h-5 animate-spin mx-auto" /> : 'Reset Password'}
          </button>
        </form>
      </div>

      <div className="text-center pb-8 flex items-center justify-center space-x-1 text-sm">
        <span className="text-gray-500 font-medium italic">Remember password?</span>
        <Link to="/login" className="font-black text-blue-600">Log In</Link>
      </div>
    </div>
  );
}


