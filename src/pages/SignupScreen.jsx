import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register } from '../services/api';
import { Brain, Eye, EyeOff, CheckCircle2 } from 'lucide-react';

export default function SignupScreen() {
  const [step, setStep] = useState(1); // 1: Register, 3: Success
  const [form, setForm] = useState({
    name: '', email: '', password: '', age: '', gender: 'other', location: '', contact_number: '', user_type: 'patient'
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const update = (field) => (e) => setForm(prev => ({ ...prev, [field]: e.target.value }));

  const handleSignup = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    const res = await register({
      ...form,
      age: parseInt(form.age, 10)
    });
    if (res.status === 'success') {
      setStep(3); // Direct success
      setTimeout(() => navigate('/login'), 2000);
    } else {
      setError(res.message);
    }
    setIsLoading(false);
  };

  if (step === 3) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6">
          <CheckCircle2 className="w-12 h-12 text-green-600" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Registered!</h1>
        <p className="text-gray-500">Your account has been created successfully.<br/>Taking you to login...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-teal-50 flex flex-col p-6">
      <div className="flex-1 flex flex-col max-w-md w-full mx-auto justify-center space-y-6">

        <div className="text-center space-y-2 mt-6">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-teal-400 rounded-2xl mx-auto flex items-center justify-center shadow-lg">
            <Brain className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-extrabold text-gray-900">
            Create Account
          </h1>
          <p className="text-gray-500 text-xs">
            Join us on your healing journey
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-sm text-red-600 font-medium">
            ⚠️ {error}
          </div>
        )}

        {step === 1 ? (
          <form onSubmit={handleSignup} className="space-y-3">
            <div className="grid grid-cols-2 gap-2 bg-gray-100 p-1 rounded-xl mb-2">
              {['patient', 'doctor'].map(role => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setForm(f => ({ ...f, user_type: role }))}
                  className={`py-2 rounded-lg text-xs font-bold capitalize transition-all ${form.user_type === role ? 'bg-white shadow text-blue-600' : 'text-gray-500'}`}
                >
                  {role}
                </button>
              ))}
            </div>

            <input placeholder="Full Name" required value={form.name} onChange={update('name')}
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-400 text-sm" />
            
            <input type="email" placeholder="Email" required value={form.email} onChange={update('email')}
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-400 text-sm" />

            <div className="relative">
              <input type={showPassword ? 'text' : 'password'} placeholder="Password" required value={form.password} onChange={update('password')}
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-400 text-sm pr-12" />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <input type="number" placeholder="Age" required value={form.age} onChange={update('age')}
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-400 text-sm" />
              <select value={form.gender} onChange={update('gender')}
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-400 text-sm">
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>

            <input placeholder="Location" value={form.location} onChange={update('location')}
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-400 text-sm" />

            <input placeholder="Phone Number" value={form.contact_number} onChange={update('contact_number')}
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-400 text-sm" />

            <button type="submit" disabled={isLoading}
              className="w-full bg-blue-600 text-white font-bold py-4 rounded-xl shadow-lg hover:scale-[1.02] active:scale-95 transition-all flex justify-center mt-4">
              {isLoading ? <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" /> : 'Register'}
            </button>
          </form>
        ) : null}

        <div className="text-center pb-8 flex items-center justify-center space-x-1 text-sm">
          <span className="text-gray-500">Already have an account?</span>
          <Link to="/login" className="font-bold text-blue-600">Sign In</Link>
        </div>
      </div>
    </div>
  );
}
