import React, { useState, useEffect } from 'react';
import { 
  Brain, Leaf, Sparkles, RefreshCw, Sun, CheckCircle, 
  Map, PlayCircle, Users, Activity, Heart, ChevronRight,
  Pencil, MessageSquare, Mail, User, Bell, CheckCircle2
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  getPatientDashboard, 
  getMyVideos, 
  getMyMedications,
  getImageUrl,
  getVideoUrl,
  markMedicationTaken,
  getPrimaryDoctor,
  getAssignedTests
} from '../../services/api';


// --- Sub-components (mirroring iOS structure) ---

const StatCard = ({ title, value, icon: Icon, colorClass, iconColorClass }) => (
  <div className="flex-1 bg-white rounded-3xl p-5 shadow-sm border border-gray-100 flex flex-col items-start transition-all active:scale-[0.98]">
    <div className={`w-10 h-10 ${colorClass} rounded-xl flex items-center justify-center mb-3`}>
       <Icon className={`w-6 h-6 ${iconColorClass}`} />
    </div>
    <div className="text-2xl font-black text-gray-900">{value}</div>
    <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{title}</div>
  </div>
);

const SectionHeader = ({ title, actionText, onAction }) => (
  <div className="flex items-center justify-between px-5 mb-4">
    <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest">{title}</h3>
    {actionText && (
      <button onClick={onAction} className="text-teal-600 text-xs font-bold hover:underline uppercase tracking-wide">
        {actionText}
      </button>
    )}
  </div>
);

const DoctorCard = ({ doctor, isLoading }) => {
  if (isLoading) {
    return (
      <div className="mx-5 bg-white rounded-3xl p-5 shadow-sm border border-gray-100 h-24 animate-pulse flex items-center mb-6">
        <div className="w-16 h-16 bg-gray-100 rounded-full mr-4" />
        <div className="flex-1 space-y-2">
          <div className="h-4 bg-gray-100 rounded w-1/2" />
          <div className="h-3 bg-gray-100 rounded w-1/3" />
        </div>
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="mx-5 bg-white rounded-3xl p-5 shadow-sm border border-gray-100 flex items-center justify-center h-20 mb-6">
        <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">No Assigned Doctor</span>
      </div>
    );
  }

  return (
    <div className="mx-5 bg-white rounded-3xl p-5 shadow-sm border border-gray-100 flex items-center mb-6">
      <div className="w-16 h-16 bg-teal-50 rounded-full flex items-center justify-center mr-4 border-2 border-teal-100 overflow-hidden">
        {doctor.profileImage ? (
          <img src={getImageUrl(doctor.profileImage)} className="w-full h-full object-cover" alt="dr" />
        ) : (
          <User className="w-8 h-8 text-teal-600" />
        )}
      </div>
      <div className="flex-1">
        <h4 className="font-bold text-gray-900">{doctor.name?.includes('Dr.') ? doctor.name : `Dr. ${doctor.name || ""}`}</h4>
        <p className="text-xs text-secondary font-medium tracking-wide">{doctor.specialization || ""}</p>
        <div className="flex items-center mt-1.5 ">
          <div className="w-3.5 h-3.5 bg-blue-500 rounded-full flex items-center justify-center mr-1">
            <CheckCircle className="w-2.5 h-2.5 text-white" />
          </div>
          <span className="text-[9px] font-black text-blue-600 uppercase tracking-tight">Primary Doctor</span>
        </div>
      </div>
    </div>
  );
};

const QuickActionButton = ({ title, icon: Icon, colorClass, iconColor, onClick }) => (
  <button 
    onClick={onClick}
    className="bg-white rounded-3xl p-4 shadow-sm border border-gray-100 flex flex-col items-center justify-center active:scale-95 transition-transform"
  >
    <div className={`w-12 h-12 ${colorClass} rounded-full flex items-center justify-center mb-2`}>
       <Icon className={`w-6 h-6 ${iconColor}`} />
    </div>
    <span className="text-[11px] font-bold text-gray-900">{title}</span>
  </button>
);

// --- Main component ---

export default function MindScreen() {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [dashboard, setDashboard] = useState(null);
  const [videos, setVideos] = useState([]);
  const [meds, setMeds] = useState([]);
  const [doctor, setDoctor] = useState(null);
  const [assignedTests, setAssignedTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [doctorLoading, setDoctorLoading] = useState(true);
  
  const quotes = [
    "You are stronger than today feels.",
    "One small step today is enough.",
    "Healing takes time, and that is okay.",
    "You matter, and your progress matters.",
    "Keep going, brighter days are ahead."
  ];
  
  const [quoteIndex, setQuoteIndex] = useState(0);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [dashRes, videoRes, medRes, testRes] = await Promise.all([
        getPatientDashboard(),
        getMyVideos(),
        getMyMedications(),
        getAssignedTests()
      ]);
      
      if (dashRes.status === 'success') setDashboard(dashRes.data);
      if (videoRes.status === 'success') setVideos(videoRes.data);
      if (medRes.status === 'success') setMeds(medRes.data);
      if (testRes.status === 'success') setAssignedTests(testRes.data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const fetchDoctorData = async () => {
    if (!user?.id) return;
    setDoctorLoading(true);
    const res = await getPrimaryDoctor(user.id);
    if (res.status === 'success') setDoctor(res.data);
    setDoctorLoading(false);
  };

  useEffect(() => {
    fetchAllData();
    fetchDoctorData();
    
    const interval = setInterval(() => {
      setQuoteIndex(prev => (prev + 1) % quotes.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleToggleMed = async (med) => {
     const res = await markMedicationTaken(med.id);
     if (res.status === 'success') {
       setMeds(prev => prev.map(m => m.id === med.id ? { ...m, isTaken: !m.isTaken } : m));
     }
  };

  return (
    <div className="min-h-full bg-gray-50 pb-32 overflow-x-hidden">
      {/* Header (iOS Style) */}
      <div className="flex items-center justify-between px-6 pt-14 pb-6">
        <div>
          <h2 className="text-2xl font-black text-gray-900 tracking-tight leading-tight">
            Peaceful Day, {user?.name?.split(' ')[0] || "Friend"}
          </h2>
          <p className="text-sm text-gray-500 font-bold opacity-60">Your healing journey matters</p>
        </div>
        <button 
          onClick={fetchAllData} 
          className="bg-white p-3.5 rounded-2xl shadow-sm text-teal-600 active:scale-95 transition-all border border-gray-100"
        >
          <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Mood Score & Healing Level Cards */}
      <div className="flex px-5 space-x-4 mb-10">
        <StatCard 
          title="Mood Score" 
          value={`${dashboard?.recent_test_score ?? 0}%`} 
          icon={Sun} 
          colorClass="bg-orange-50" 
          iconColorClass="text-orange-400" 
        />
        <StatCard 
          title="Healing Level" 
          value={`Stage ${dashboard?.tree_level ?? 0}/4`} 
          icon={Leaf} 
          colorClass="bg-teal-50" 
          iconColorClass="text-teal-500" 
        />
      </div>

      {/* Your Practitioner */}
      <SectionHeader title="Your Practitioner" />
      <DoctorCard doctor={doctor} isLoading={doctorLoading} />

      {/* Assigned Assessments */}
      <SectionHeader title="Assigned Assessments" />
      <div className="mx-5 mb-8">
        <div 
          onClick={() => navigate('/patient/tests')}
          className="bg-white p-5 rounded-[2rem] shadow-sm border border-gray-100 flex items-center active:scale-[0.98] transition-transform cursor-pointer"
        >
          <div className="flex-1">
             <h4 className="font-bold text-gray-900 text-base">Assessment Tasks</h4>
             <p className="text-[10px] text-teal-600 font-black uppercase mt-1 tracking-widest">
               {assignedTests.length > 0 ? `${assignedTests.length} Pending Tasks` : 'No Pending Tasks'}
             </p>
          </div>

          <button className="bg-teal-600 text-white px-5 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-teal-50">
             Open Tests
          </button>
        </div>
      </div>

      {/* Fast Daily Check-In Hero */}
      <div className="px-5 mb-10">
        <button 
           onClick={() => navigate('/patient/check-in')}
           className="w-full bg-gradient-to-r from-teal-500 via-teal-600 to-blue-500 p-5 rounded-3xl shadow-xl shadow-teal-100 text-white flex items-center justify-center group active:scale-95 transition-all"
        >
           <Sparkles className="w-5 h-5 mr-3 animate-pulse" />
           <span className="font-black tracking-widest text-sm">FAST DAILY CHECK-IN</span>
        </button>
      </div>

      {/* Daily Affirmation Slider */}
      <SectionHeader title="Daily Affirmation" />
      <div className="px-5 mb-10">
        <div className="bg-white rounded-[2.5rem] p-10 shadow-sm border border-gray-100 text-center min-h-[140px] flex flex-col justify-center relative overflow-hidden group">
          <p className="text-xl font-medium italic text-teal-800 leading-relaxed relative z-10" style={{ fontFamily: 'Georgia, serif' }}>
            "{quotes[quoteIndex]}"
          </p>
          <div className="flex justify-center gap-2 mt-8">
            {quotes.map((_, i) => (
              <div key={i} className={`h-1.5 rounded-full transition-all duration-500 ${i === quoteIndex ? 'w-8 bg-teal-500' : 'w-2.5 bg-teal-50'}`} />
            ))}
          </div>
        </div>
      </div>

      {/* Calm Your Mind Horizontal Scroll */}
      <SectionHeader title="Calm Your Mind" actionText="Explore More" onAction={() => navigate('/patient/calm')} />
      <div className="flex overflow-x-auto px-5 pb-6 gap-4 hide-scrollbar mb-8">
        {videos.length > 0 ? (
          videos.map(v => (
            <div 
              key={v.id} 
              onClick={() => navigate('/patient/calm')}
              className="min-w-[240px] bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100 active:scale-95 transition-transform cursor-pointer group"
            >
              <div className="h-36 bg-gray-100 relative">
                {v.thumbnailUrl ? (
                  <img src={getImageUrl(v.thumbnailUrl)} className="w-full h-full object-cover" alt={v.title} />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-teal-50">
                    <PlayCircle className="w-12 h-12 text-teal-200" />
                  </div>
                )}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center">
                     <PlayCircle className="w-10 h-10 text-white fill-teal-600" />
                  </div>
                </div>
              </div>
              <div className="p-4">
                <h5 className="font-bold text-gray-900 truncate">{v.title}</h5>
                <p className="text-xs text-gray-400 font-medium mt-1">{v.description || "Educational Video"}</p>
              </div>
            </div>
          ))
        ) : (
          <div className="min-w-[240px] h-40 bg-white rounded-3xl border border-dashed border-gray-200 flex items-center justify-center text-gray-300 text-[10px] font-black uppercase tracking-widest">
            No Educational Videos Available
          </div>
        )}
      </div>

      {/* My Prescriptions Horizontal Scroll */}
      <SectionHeader title="My Prescriptions" actionText="See All" onAction={() => navigate('/patient/support')} />
      <div className="flex overflow-x-auto px-5 pb-6 gap-4 hide-scrollbar mb-10">
        {meds.length > 0 ? (
          meds.map(med => (
            <div key={med.id} className="min-w-[160px] bg-white rounded-3xl p-5 shadow-sm border border-gray-100 flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <div className="w-9 h-9 bg-teal-600 rounded-full flex items-center justify-center">
                  <Heart className="w-4 h-4 text-white fill-white" />
                </div>
                <button 
                  onClick={() => handleToggleMed(med)}
                  className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all ${
                    med.isTaken ? 'bg-green-500 border-green-500' : 'border-gray-200'
                  }`}
                >
                  {med.isTaken && <CheckCircle className="w-4 h-4 text-white" />}
                </button>
              </div>
              <h5 className="text-sm font-black text-gray-900 truncate">{med.medicationName}</h5>
              <p className="text-[10px] text-gray-400 font-bold mt-0.5">{med.dosage}</p>
              <p className="text-[9px] text-teal-600 font-black mt-4 uppercase tracking-tighter">
                {med.doctor_name || med.doctorName || (doctor ? doctor.name : '') ? `Dr. ${(med.doctor_name || med.doctorName || (doctor ? doctor.name : '')).replace(/^Dr\.\s*/i, '')}` : 'Prescribed'}
              </p>
            </div>
          ))
        ) : (
          <div className="min-w-[160px] h-32 bg-white rounded-3xl border border-dashed border-gray-200 flex items-center justify-center text-gray-300 text-[10px] font-black uppercase tracking-widest">
            No medications
          </div>
        )}
      </div>

      {/* Recovery Toolkit Grid (Match iOS Order & Icons) */}
      <SectionHeader title="Recovery Toolkit" />
      <div className="grid grid-cols-2 gap-4 px-5 mb-12">
        <QuickActionButton 
          title="Journal" 
          icon={Pencil} 
          colorClass="bg-orange-50" 
          iconColor="text-orange-500" 
          onClick={() => navigate('/patient/support')} 
        />
        <QuickActionButton 
          title="Habits" 
          icon={CheckCircle2} 
          colorClass="bg-green-50" 
          iconColor="text-green-500" 
          onClick={() => navigate('/patient/profile')} 
        />
        <QuickActionButton 
          title="Mood Map" 
          icon={Map} 
          colorClass="bg-blue-50" 
          iconColor="text-blue-500" 
          onClick={() => navigate('/patient/journey')} 
        />
        <QuickActionButton 
          title="Counselor" 
          icon={User} 
          colorClass="bg-purple-50" 
          iconColor="text-purple-600" 
          onClick={() => navigate('/patient/profile')} 
        />
        <QuickActionButton 
          title="Dr. Advice" 
          icon={MessageSquare} 
          colorClass="bg-teal-50" 
          iconColor="text-teal-600" 
          onClick={() => navigate('/patient/advice')} 
        />
        <QuickActionButton 
          title="Inbox" 
          icon={Mail} 
          colorClass="bg-indigo-50" 
          iconColor="text-indigo-600" 
          onClick={() => navigate('/patient/advice')} 
        />
      </div>

    </div>
  );
}
