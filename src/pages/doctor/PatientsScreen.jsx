import React, { useState, useEffect } from 'react';
import { 
  UserCircle, RefreshCw, ChevronRight, Users, 
  Pill, List, Video, MessageSquare, Mail, 
  FileText, Activity, Bell, UserPlus, CheckCircle, AlertCircle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { 
  getDoctorDashboard, 
  getAllPatients, 
  getUnassignedPatients,
  acceptPatient,
  completeTreatment,
  getImageUrl, 
  getAllTestResults 
} from '../../services/api';
import { useNavigate } from 'react-router-dom';

const StatCard = ({ title, value, color, bg, textColor, onClick }) => (
  <button 
    onClick={onClick}
    className={`${bg} rounded-2xl p-6 flex flex-col items-center justify-center shadow-sm border border-white/50 w-full active:scale-95 transition-all`}
  >
    <span className={`text-4xl font-black ${textColor}`}>{value ?? '0'}</span>
    <span className="text-[11px] text-gray-500 font-bold mt-2 uppercase tracking-wider">{title}</span>
  </button>
);

const ActionCard = ({ title, subtitle, icon: Icon, color, onClick }) => (
  <button 
    onClick={onClick}
    className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center w-full active:scale-[0.98] transition-transform text-left"
  >
    <div className={`w-12 h-12 ${color.bg} rounded-2xl flex items-center justify-center mr-4`}>
      <Icon className={`w-6 h-6 ${color.text}`} />
    </div>
    <div className="flex-1">
      <h4 className="font-bold text-gray-900 leading-tight">{title}</h4>
      <p className="text-[11px] text-gray-400 font-medium mt-0.5">{subtitle}</p>
    </div>
    <ChevronRight className="w-5 h-5 text-gray-300" />
  </button>
);

export default function PatientsScreen() {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [patients, setPatients] = useState([]);
  const [unassignedPatients, setUnassignedPatients] = useState([]);
  const [testResults, setTestResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState({ text: '', isError: false });

  const fetchAll = async () => {
    setLoading(true);
    setActionMessage({ text: '', isError: false });
    try {
      const [patRes, unassignedRes, testRes] = await Promise.all([
        getAllPatients(),
        getUnassignedPatients(),
        getAllTestResults()
      ]);

      if (patRes.status === 'success') setPatients(patRes.data || []);
      if (unassignedRes.status === 'success') setUnassignedPatients(unassignedRes.data || []);
      if (testRes.status === 'success') setTestResults(testRes.data || []);
    } catch (err) {
      setActionMessage({ text: "Connection sync failed.", isError: true });
    }
    setLoading(false);
  };

  useEffect(() => { fetchAll(); }, []);

  const handleAcceptPatient = async (patientId, name) => {
    setLoading(true);
    const res = await acceptPatient(patientId);
    if (res.status === 'success') {
      setActionMessage({ text: `Accepted patient ${name}! You are now their assigned doctor.`, isError: false });
      await fetchAll();
    } else {
      setActionMessage({ text: res.message || 'Failed to accept patient', isError: true });
      setLoading(false);
    }
  };

  const handleCompleteTreatment = async (patientId, name) => {
    if (!window.confirm(`Are you sure you want to complete treatment for ${name}? The patient will become unassigned.`)) return;
    setLoading(true);
    const res = await completeTreatment(patientId);
    if (res.status === 'success') {
      setActionMessage({ text: `Discharged ${name}. Patient is now unassigned.`, isError: false });
      await fetchAll();
    } else {
      setActionMessage({ text: res.message || 'Failed to complete treatment', isError: true });
      setLoading(false);
    }
  };

  const profileImg = getImageUrl(user?.profileImage);

  return (
    <div className="min-h-full bg-transparent pb-32">
      {/* Header */}
      <div className="bg-[#007AFF] px-8 pt-16 pb-12 flex flex-col items-start shadow-xl rounded-b-[2.5rem]">
        <div className="flex items-center justify-between w-full mb-8">
           <div className="flex items-center space-x-5">
              <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border-2 border-white/40 overflow-hidden shadow-2xl">
                {profileImg 
                  ? <img src={profileImg} className="w-full h-full object-cover" alt="dr" />
                  : <UserCircle className="w-12 h-12 text-white" />}
              </div>
              <div className="space-y-1">
                <h2 className="text-3xl font-black text-white tracking-tight">Hi, Dr. {user?.name}</h2>
                <p className="text-blue-100 text-[13px] font-bold opacity-80 uppercase tracking-widest">{user?.email}</p>
              </div>
           </div>
           
           <div className="flex items-center space-x-3">
              <button onClick={fetchAll} className="p-3 bg-white/20 rounded-2xl text-white backdrop-blur-md active:rotate-180 transition-transform">
                <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
              </button>
           </div>
        </div>
      </div>

      <div className="px-6 -mt-8">
        {/* Banner Messages */}
        {actionMessage.text && (
          <div className={`mb-6 p-4 rounded-2xl flex items-center gap-3 text-xs font-bold ${
            actionMessage.isError ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
          }`}>
            {actionMessage.isError ? <AlertCircle className="w-5 h-5" /> : <CheckCircle className="w-5 h-5" />}
            <span>{actionMessage.text}</span>
          </div>
        )}

        {/* Quick Stats */}
        <div className="flex space-x-4 mb-10">
          <StatCard 
            title="My Active Patients" 
            value={patients.length} 
            textColor="text-blue-600" 
            bg="bg-blue-50" 
            onClick={() => {}} 
          />
          <StatCard 
            title="Unassigned Patients" 
            value={unassignedPatients.length} 
            textColor="text-amber-600" 
            bg="bg-amber-50" 
            onClick={() => {}} 
          />
        </div>

        {/* Unassigned Patients Section */}
        {unassignedPatients.length > 0 && (
          <div className="mb-10">
            <div className="flex justify-between items-end mb-5 px-1">
              <div>
                <h3 className="text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2">
                  <UserPlus className="w-6 h-6 text-amber-500" />
                  Unassigned Patients ({unassignedPatients.length})
                </h3>
                <p className="text-xs text-gray-400 font-medium">Click Accept Patient to become their primary doctor.</p>
              </div>
            </div>

            <div className="space-y-3">
              {unassignedPatients.map((p) => (
                <div key={p.id} className="bg-amber-50/60 p-5 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between shadow-sm border border-amber-200/60 gap-4">
                  <div className="flex items-center min-w-0">
                    <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center mr-4 border border-amber-200 overflow-hidden flex-shrink-0">
                      {p.profileImage || p.profile_image 
                        ? <img src={getImageUrl(p.profileImage || p.profile_image)} className="w-full h-full object-cover" alt="p" />
                        : <span className="text-amber-700 font-black text-lg">{p.name?.[0] || 'P'}</span>}
                    </div>
                    <div className="flex-1 text-left min-w-0">
                      <span className="text-base font-bold text-gray-900 block truncate">{p.name}</span>
                      <span className="text-[10px] text-amber-800/80 font-black uppercase tracking-widest leading-none mt-1 block">{p.email || `Patient #${p.id}`} • Unassigned</span>
                    </div>
                  </div>

                  <button 
                    onClick={() => handleAcceptPatient(p.id, p.name)}
                    className="px-5 py-3 bg-amber-600 hover:bg-amber-700 text-white rounded-2xl font-black text-xs uppercase tracking-wider shadow-md shadow-amber-200 active:scale-95 transition-all flex items-center justify-center gap-2"
                  >
                    <UserPlus className="w-4 h-4" />
                    Accept Patient
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* My Active Patients */}
        <div className="mb-10">
          <div className="flex justify-between items-end mb-5 px-1">
            <h3 className="text-2xl font-black text-gray-900 tracking-tight">My Active Patients ({patients.length})</h3>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 gap-3">
               {[1,2,3].map(i => <div key={i} className="h-20 bg-gray-100 rounded-2xl animate-pulse" />)}
            </div>
          ) : patients.length === 0 ? (
            <div className="bg-white rounded-[2.5rem] p-10 text-center border border-dashed border-gray-200">
               <div className="text-4xl mb-4 grayscale opacity-50">👥</div>
               <p className="text-gray-400 font-bold text-[10px] uppercase tracking-widest">No Assigned Active Patients</p>
               <p className="text-xs text-gray-400 mt-2 font-medium">Accept a patient from the Unassigned list above to begin treatment.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {patients.map((p) => {
                const totalDays = p.total_days ?? p.totalDays ?? p.assigned_medications ?? p.assignedMedications ?? 0;
                const completedDays = p.completed_days ?? p.completedDays ?? p.completed_medications ?? p.completedMedications ?? 0;
                const remainingDays = p.remaining_days ?? p.remainingDays ?? p.remaining_medications ?? p.remainingMedications ?? 0;
                const healing = p.healing_percentage ?? p.healingPercentage ?? 0;

                return (
                  <div key={p.id} className="bg-white p-5 rounded-3xl flex flex-col shadow-sm border border-gray-100 gap-4">
                    <div className="flex items-center justify-between flex-wrap gap-4">
                      <div className="flex items-center flex-1 min-w-0">
                        <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center mr-4 border border-blue-100 overflow-hidden flex-shrink-0">
                          {p.profileImage || p.profile_image 
                            ? <img src={getImageUrl(p.profileImage || p.profile_image)} className="w-full h-full object-cover" alt="p" />
                            : <span className="text-blue-600 font-black text-lg">{p.name?.[0] || 'P'}</span>}
                        </div>
                        <div className="flex-1 text-left min-w-0">
                          <span className="text-base font-bold text-gray-900 block truncate">{p.name}</span>
                          <span className="text-[10px] text-gray-400 font-black uppercase tracking-widest leading-none mt-1 block">{p.email || `Patient #${p.id}`}</span>
                        </div>
                      </div>

                      <button 
                        onClick={() => handleCompleteTreatment(p.id, p.name)}
                        className="px-4 py-2 bg-gray-100 hover:bg-emerald-50 hover:text-emerald-700 text-gray-600 rounded-xl font-bold text-[11px] uppercase tracking-wider transition-all"
                      >
                        Discharge / Complete
                      </button>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap text-[11px] font-bold pt-2 border-t border-gray-50">
                      <span className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-xl">Total Days: {totalDays}</span>
                      <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-xl">Completed: {completedDays}/{totalDays}</span>
                      <span className="px-3 py-1 bg-amber-50 text-amber-600 rounded-xl">Remaining: {remainingDays} Days</span>
                      <span className="px-3 py-1 bg-teal-50 text-teal-600 rounded-xl font-black">Healing: {healing}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="mb-10">
          <h3 className="text-2xl font-black text-gray-900 mb-6 px-1 tracking-tight">Quick Actions</h3>
          <div className="space-y-4">
             <ActionCard 
               title="Prescribe Support" 
               subtitle="Assign medicine & plans to patients" 
               icon={Pill} 
               color={{ bg: 'bg-green-50', text: 'text-green-600' }} 
               onClick={() => navigate('/doctor/prescriptions')} 
             />
             <ActionCard 
               title="Manage Videos" 
               subtitle="View, edit or delete your videos" 
               icon={Video} 
               color={{ bg: 'bg-purple-50', text: 'text-purple-600' }} 
               onClick={() => navigate('/doctor/upload')} 
             />
             <ActionCard 
               title="Send Recommendations" 
               subtitle="Advice, counselling & session links" 
               icon={MessageSquare} 
               color={{ bg: 'bg-blue-50', text: 'text-blue-600' }} 
               onClick={() => navigate('/doctor/communication')} 
             />
          </div>
        </div>
      </div>
    </div>
  );
}
