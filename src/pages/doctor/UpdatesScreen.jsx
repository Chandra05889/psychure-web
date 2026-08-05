import React, { useState, useEffect } from 'react';
import { 
  RefreshCw, Search, Clock, Activity, 
  Calendar, CheckCircle2, Pill, ClipboardList,
  AlertCircle
} from 'lucide-react';
import { getPatientActivity } from '../../services/api';

const ActivityIcon = ({ type }) => {
  switch (type) {
    case 'test_completed':
      return <div className="w-12 h-12 bg-orange-50 rounded-2xl flex items-center justify-center text-orange-500"><ClipboardList className="w-6 h-6" /></div>;
    case 'daily_checkin':
      return <div className="w-12 h-12 bg-teal-50 rounded-2xl flex items-center justify-center text-teal-600"><CheckCircle2 className="w-6 h-6" /></div>;
    case 'medication_taken':
      return <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-500"><Pill className="w-6 h-6" /></div>;
    default:
      return <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center text-gray-400"><Activity className="w-6 h-6" /></div>;
  }
};

export default function UpdatesScreen() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const fetchActivities = async () => {
    setLoading(true);
    setError('');
    const res = await getPatientActivity();
    if (res.status === 'success') {
      setActivities(res.data || []);
    } else {
      setError(res.message);
    }
    setLoading(false);
  };

  useEffect(() => { fetchActivities(); }, []);

  const filtered = activities.filter(a => 
    a.patientName?.toLowerCase().includes(search.toLowerCase()) ||
    a.title?.toLowerCase().includes(search.toLowerCase()) ||
    a.message?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-full bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white px-6 pt-14 pb-12 shadow-sm rounded-b-[3.5rem] border-b border-gray-100">
        <div className="flex justify-between items-start mb-8">
           <div>
              <h1 className="text-4xl font-black text-gray-900 tracking-tight">Patient Updates</h1>
              <p className="text-xs font-bold text-teal-600 uppercase tracking-widest mt-1 opacity-70">Real-time Clinical Feed</p>
           </div>
           <button 
             onClick={fetchActivities}
             className="bg-white p-4 rounded-[1.5rem] shadow-sm border border-gray-100 active:rotate-180 transition-transform text-teal-600"
           >
             <RefreshCw className={`w-6 h-6 ${loading ? 'animate-spin' : ''}`} />
           </button>
        </div>

        <div className="relative group">
           <input 
             type="text" 
             placeholder="Search by patient or activity..." 
             className="w-full bg-gray-50 border border-gray-100 rounded-[2.5rem] py-5 px-14 text-sm font-bold shadow-inner focus:ring-2 focus:ring-teal-400 outline-none transition-all"
             value={search} onChange={e => setSearch(e.target.value)}
           />
           <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-teal-400 transition-colors" />
        </div>
      </div>

      {error && (
        <div className="mx-5 mt-6 bg-red-50 text-red-600 p-5 rounded-3xl text-xs font-bold border border-red-100 flex items-center gap-3">
           <AlertCircle className="w-5 h-5" /> {error}
        </div>
      )}

      {/* Activity Timeline */}
      <div className="px-6 mt-10">
        <div className="flex justify-between items-center mb-8 px-2">
           <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] flex items-center">
             <Clock className="w-3 h-3 mr-2" /> Recent Activities
           </h3>
           <span className="text-[10px] font-black text-teal-600 uppercase bg-teal-50 px-4 py-1.5 rounded-full">
             {filtered.length} Updates
           </span>
        </div>

        {loading ? (
          <div className="space-y-4">
             {[1,2,3,4].map(i => (
               <div key={i} className="bg-white h-28 rounded-[2.5rem] p-6 flex items-center gap-4 animate-pulse">
                 <div className="w-14 h-14 bg-gray-50 rounded-2xl" />
                 <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-50 rounded w-1/3" />
                    <div className="h-3 bg-gray-50 rounded w-1/2" />
                 </div>
               </div>
             ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-[3rem] p-20 text-center border-dashed border-2 border-gray-100">
             <div className="w-20 h-20 bg-teal-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <Activity className="w-10 h-10 text-teal-200" />
             </div>
             <p className="text-gray-900 font-extrabold text-lg">Silence is peaceful...</p>
             <p className="text-xs text-gray-400 mt-2 font-medium max-w-[200px] mx-auto">No recent patient activity recorded in the system.</p>
          </div>
        ) : (
          <div className="space-y-5">
            {filtered.map(activity => (
              <div 
                key={`${activity.type}-${activity.id}`} 
                className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-gray-50 flex items-start group hover:shadow-md transition-all active:scale-[0.99]"
              >
                 <ActivityIcon type={activity.type} />
                 
                 <div className="flex-1 ml-5 min-w-0">
                    <div className="flex justify-between items-start">
                       <h4 className="font-extrabold text-gray-900 text-lg leading-tight truncate">{activity.patientName}</h4>
                       <span className="text-[10px] font-bold text-gray-300 uppercase whitespace-nowrap ml-2">
                          {new Date(activity.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                       </span>
                    </div>
                    
                    <div className="flex items-center mt-1">
                       <span className={`text-[10px] font-black uppercase tracking-wider ${
                         activity.type === 'test_completed' ? 'text-orange-500' : 
                         activity.type === 'daily_checkin' ? 'text-teal-600' : 'text-indigo-500'
                       }`}>
                          {activity.title}
                       </span>
                    </div>
                    
                    <p className="text-sm text-gray-500 font-medium mt-3 pb-1 border-b border-gray-50">
                       {activity.message}
                    </p>

                    <div className="mt-3 flex items-center text-[9px] font-bold text-gray-300 uppercase tracking-widest gap-2">
                       <Calendar className="w-3 h-3" />
                       {new Date(activity.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                    </div>
                 </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Floating Action Hint */}
      {!loading && activities.length > 0 && (
        <div className="px-6 mt-12 mb-10">
          <div className="bg-white border border-gray-100 rounded-[2.5rem] p-8 text-center shadow-sm relative overflow-hidden group">
             <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-150 transition-transform">
                <Activity size={80} />
             </div>
             <h5 className="font-black text-gray-900 text-sm uppercase tracking-widest mb-2">Automated Insights</h5>
             <p className="text-xs text-secondary font-medium leading-relaxed">
               A high frequency of 'Mood: Great' usually correlates with consistent medication adherence.
             </p>
          </div>
        </div>
      )}
    </div>
  );
}
