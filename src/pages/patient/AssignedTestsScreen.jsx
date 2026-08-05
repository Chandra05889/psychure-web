import React, { useState, useEffect } from 'react';
import { RefreshCw, ClipboardList, ChevronRight, Activity, AlertCircle, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getAssignedTests } from '../../services/api';

export default function AssignedTestsScreen() {
  const navigate = useNavigate();
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchTests = async () => {
    setLoading(true);
    setError('');
    const res = await getAssignedTests();
    if (res.status === 'success') {
      setTests(res.data || []);
    } else {
      setError(res.message);
    }
    setLoading(false);
  };

  useEffect(() => { fetchTests(); }, []);

  return (
    <div className="min-h-full bg-gray-50 pb-32">
      {/* Header */}
      <div className="bg-white px-6 pt-14 pb-8 shadow-sm border-b border-gray-100 rounded-b-[3rem] mb-8">
        <div className="flex justify-between items-center">
           <div>
              <h1 className="text-3xl font-black text-gray-900 tracking-tight">Your Tests</h1>
              <p className="text-xs font-bold text-teal-600 uppercase tracking-widest mt-1">Pending Assessments</p>
           </div>
           <button onClick={fetchTests} className="p-3 bg-teal-50 text-teal-600 rounded-2xl active:rotate-180 transition-transform">
              <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
           </button>
        </div>
      </div>

      {error && (
        <div className="mx-5 mb-6 bg-red-50 text-red-600 p-4 rounded-2xl text-xs font-bold border border-red-100 flex items-center gap-2">
           <AlertCircle className="w-4 h-4" /> {error}
        </div>
      )}

      <div className="px-5 space-y-4">
        {loading ? (
          <div className="space-y-4">
             {[1,2].map(i => <div key={i} className="h-28 bg-white rounded-[2rem] animate-pulse" />)}
          </div>
        ) : tests.length === 0 ? (
          <div className="bg-white rounded-[2.5rem] p-16 text-center border-dashed border-2 border-gray-100">
             <div className="text-5xl mb-4 grayscale opacity-50">📋</div>
             <p className="font-black text-gray-900 uppercase text-sm tracking-widest">No Assessments Available</p>
             <p className="text-[10px] text-gray-400 mt-2 font-medium">Your doctor hasn't assigned any new assessments yet.</p>
             <button 
               onClick={() => navigate('/patient/check-in')}
               className="mt-8 bg-teal-600 text-white px-8 py-3 rounded-2xl font-bold text-xs uppercase tracking-widest shadow-lg shadow-teal-100"
             >
               Daily Check-in
             </button>
          </div>
        ) : (
          tests.map(t => {
            const docName = (t.doctor_name || t.doctorName || '').replace(/^Dr\.\s*/i, '');
            return (
              <div 
                key={t.id} 
                onClick={() => navigate('/patient/check-in', { state: { testId: t.id, testName: t.testName || t.test_name } })}
                className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-gray-100 flex items-center group active:scale-[0.98] transition-all cursor-pointer"
              >
                 <div className="w-14 h-14 bg-teal-50 rounded-2xl flex items-center justify-center mr-5 group-hover:scale-110 transition-transform">
                    <ClipboardList className="w-7 h-7 text-teal-600" />
                 </div>
                 <div className="flex-1">
                    <h4 className="font-black text-gray-900 text-base">{t.testName || t.test_name}</h4>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1 flex items-center">
                      <Clock className="w-3 h-3 mr-1" /> Assigned by {docName ? `Dr. ${docName}` : 'Your Assigned Doctor'}
                    </p>
                 </div>
                 <button className="bg-teal-600 text-white p-3 rounded-xl shadow-lg shadow-teal-50">
                    <ChevronRight className="w-5 h-5" />
                 </button>
              </div>
            );
          })
        )}
      </div>

      {/* Info Card */}
      {!loading && tests.length > 0 && (
         <div className="px-5 mt-10">
            <div className="bg-gradient-to-br from-teal-500 to-blue-600 p-8 rounded-[3rem] text-white shadow-xl shadow-teal-100">
               <Activity className="w-8 h-8 mb-4 opacity-80" />
               <h4 className="text-xl font-black mb-2 leading-tight">Clinical Assessments</h4>
               <p className="text-xs font-medium text-teal-50 leading-relaxed">
                 These tests help your practitioner monitor your recovery progress and adjust your care plan.
               </p>
            </div>
         </div>
      )}
    </div>
  );
}
