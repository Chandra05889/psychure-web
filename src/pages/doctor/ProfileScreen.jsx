import React, { useState } from 'react';
import { User, ShieldAlert, Settings, LogOut, ChevronRight, Mail, Phone, Book, X, Save, Camera, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getImageUrl, updateProfile } from '../../services/api';

export default function ProfileScreen() {
  const { user, logout, updateUser } = useAuth();
  const [showEdit, setShowEdit] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [form, setForm] = useState({
    name: user.name || '',
    email: user.email || '',
    specialization: user.specialization || '',
    contact_number: user.contactNumber || '',
    location: user.location || ''
  });

  const profileImg = getImageUrl(user.profileImage);

  const sections = [
    {
      title: "Counselor Info",
      items: [
        { label: "Name", value: user.name, icon: User, color: "text-blue-500", bg: "bg-blue-50" },
        { label: "Email", value: user.email, icon: Mail, color: "text-blue-500", bg: "bg-blue-50" },
        { label: "Specialization", value: user.specialization || 'Psychologist', icon: Book, color: "text-purple-500", bg: "bg-purple-50" },
        { label: "Contact", value: user.contactNumber || 'Not set', icon: Phone, color: "text-green-500", bg: "bg-green-50" },
      ]
    },
    {
      title: "Account Security",
      items: [
        { label: "Account Status", value: "Verified Professional", icon: ShieldAlert, color: "text-orange-500", bg: "bg-orange-50" },
        { label: "App Preferences", value: "Standard", icon: Settings, color: "text-gray-500", bg: "bg-gray-100" },
      ]
    }
  ];

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    // Backend expects specific field names
    const res = await updateProfile({
      name: form.name,
      email: form.email,
      specialization: form.specialization,
      contact_number: form.contact_number,
      location: form.location
    });

    if (res.status === 'success') {
      const u = res.data;
      updateUser({
        name: u.name,
        email: u.email,
        specialization: u.specialization,
        contactNumber: u.contact_number,
        location: u.location
      });
      setSuccess('Profile updated successfully!');
      setTimeout(() => setShowEdit(false), 1500);
    } else {
      setError(res.message);
    }
    setLoading(false);
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#F8F9FB] pb-32">
      {/* Profile Header */}
      <div className="bg-white px-6 pt-16 pb-8 border-b border-gray-100 shadow-sm rounded-b-[3rem]">
        <div className="flex flex-col items-center">
          <div className="relative group">
            <div className="w-28 h-28 rounded-[2.5rem] bg-blue-50 flex items-center justify-center mb-4 border-4 border-white shadow-xl overflow-hidden">
               {profileImg 
                 ? <img src={profileImg} className="w-full h-full object-cover" alt="dr" />
                 : <User className="w-12 h-12 text-[#007AFF]" />}
            </div>
            <button className="absolute bottom-4 right-1 bg-white p-2 rounded-xl shadow-lg border border-gray-100 group-active:scale-90 transition-transform">
               <Camera className="w-4 h-4 text-blue-600" />
            </button>
          </div>
          <h2 className="text-2xl font-black text-gray-900 leading-tight">Dr. {user?.name}</h2>
          <p className="text-gray-400 font-bold uppercase text-[10px] tracking-widest mt-1">
            {user.specialization || 'Medical Staff · Psychologist'}
          </p>
          
          <button 
            onClick={() => setShowEdit(true)}
            className="mt-6 px-10 py-3 bg-[#007AFF] text-white rounded-2xl font-black text-xs uppercase tracking-wider shadow-lg shadow-blue-100 active:scale-95 transition-all"
          >
            Edit My Details
          </button>
        </div>
      </div>

      {(error || success) && !showEdit && (
        <div className={`mx-5 mt-6 p-4 rounded-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2 duration-300 ${
          error ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-green-50 text-green-600 border border-green-100'
        }`}>
          {error ? <AlertCircle className="w-5 h-5" /> : <CheckCircle className="w-5 h-5" />}
          <span className="text-xs font-bold uppercase tracking-wide">{error || success}</span>
        </div>
      )}

      {/* Settings Sections */}
      <div className="px-5 mt-8 space-y-8">
        {sections.map((section, idx) => (
          <div key={idx}>
            <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-4 mb-4">{section.title}</h3>
            <div className="bg-white rounded-[2rem] overflow-hidden shadow-sm border border-gray-100">
              {section.items.map((item, i) => (
                <div 
                  key={i} 
                  className={`flex items-center justify-between p-5 active:bg-gray-50 transition-colors ${i !== 0 ? 'border-t border-gray-50' : ''}`}
                >
                  <div className="flex items-center space-x-4">
                    <div className={`w-10 h-10 rounded-xl ${item.bg} flex items-center justify-center`}>
                      <item.icon className={`w-5 h-5 ${item.color.replace('text-', 'text-opacity-80 text-')}`} />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider">{item.label}</p>
                      <p className="text-sm font-bold text-gray-800 mt-0.5">{item.value || 'Not set'}</p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-200" />
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Sign Out Button */}
        <button 
          onClick={logout}
          className="w-full flex items-center justify-center space-x-3 p-5 bg-white rounded-[2rem] shadow-sm border border-red-50 text-red-500 font-black uppercase text-xs tracking-widest active:scale-[0.98] transition-transform mt-4 mb-10 hover:bg-red-50"
        >
          <LogOut className="w-5 h-5" />
          <span>Sign Out Professional</span>
        </button>
      </div>

      {/* Edit Profile Modal */}
      {showEdit && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-300">
           <div className="bg-white w-full max-w-md rounded-[2.5rem] p-8 shadow-2xl animate-in slide-in-from-bottom-10 duration-400 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-8">
                 <div>
                   <h2 className="text-2xl font-black text-gray-900 tracking-tight leading-none">Edit Details</h2>
                   <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-2 px-1">Profile Information</p>
                 </div>
                 <button onClick={() => setShowEdit(false)} className="p-2 bg-gray-50 rounded-full hover:bg-gray-100 transition-colors">
                   <X className="w-5 h-5 text-gray-400" />
                 </button>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-100 text-red-600 p-4 rounded-2xl text-xs font-bold mb-6 flex items-center gap-2">
                   <AlertCircle className="w-4 h-4" />
                   {error}
                </div>
              )}

              <form onSubmit={handleUpdate} className="space-y-4">
                 <div className="space-y-1">
                   <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-4">Full Name</label>
                   <input required value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                     className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-400" />
                 </div>

                 <div className="space-y-1">
                   <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-4">Email Address</label>
                   <input type="email" required value={form.email} onChange={e => setForm({...form, email: e.target.value})}
                     className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-400" />
                 </div>

                 <div className="space-y-1">
                   <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-4">Specialization</label>
                   <input value={form.specialization} onChange={e => setForm({...form, specialization: e.target.value})}
                     placeholder="e.g. Psychologist"
                     className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-400" />
                 </div>

                 <div className="space-y-1">
                   <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-4">Contact Number</label>
                   <input value={form.contact_number} onChange={e => setForm({...form, contact_number: e.target.value})}
                     placeholder="e.g. +1234567890"
                     className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-400" />
                 </div>

                 <div className="space-y-1">
                   <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-4">Location</label>
                   <input value={form.location} onChange={e => setForm({...form, location: e.target.value})}
                     placeholder="e.g. New York, USA"
                     className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-400" />
                 </div>

                 <button 
                   type="submit" 
                   disabled={loading}
                   className="w-full bg-blue-600 text-white font-black py-4 rounded-2xl shadow-xl shadow-blue-100 active:scale-[0.98] transition-all flex justify-center items-center gap-2 mt-4"
                 >
                    {loading ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                    <span>{loading ? 'SAVING...' : 'SAVE CHANGES'}</span>
                 </button>
              </form>
           </div>
        </div>
      )}
    </div>
  );
}
