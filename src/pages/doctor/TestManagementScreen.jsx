import React, { useState, useEffect } from 'react';
import { RefreshCw, FileText, Search, ChevronRight, Activity, AlertCircle, Plus, CheckCircle, X } from 'lucide-react';
import { getAllTestResults, getAllPatients, assignTest } from '../../services/api';

export default function TestManagementScreen() {
  const [results, setResults] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assignData, setAssignData] = useState({ patientId: '', testName: 'PHQ-9' });
  const [assigning, setAssigning] = useState(false);
  const [success, setSuccess] = useState('');

  const fetchData = async () => {
    setLoading(true);
    setError('');
    const [res, patRes] = await Promise.all([
      getAllTestResults(),
      getAllPatients()
    ]);
    
    if (res.status === 'success') setResults(res.data || []);
    else setError(res.message);
    
    if (patRes.status === 'success') setPatients(patRes.data || []);
    
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handleAssign = async (e) => {
    e.preventDefault();
    if (!assignData.patientId) return alert('Select a patient');
    setAssigning(true);
    const res = await assignTest(assignData.patientId, assignData.testName);
    if (res.status === 'success') {
      setSuccess('Test assigned successfully!');
      setTimeout(() => {
        setSuccess('');
        setShowAssignModal(false);
      }, 2000);
    } else {
      alert(res.message || 'Failed to assign test');
    }
    setAssigning(false);
  };

  const filtered = results.filter(r => 
    (r.patientName || r.patient_name || '')?.toLowerCase().includes(search.toLowerCase()) || 
    (r.testName || r.test_name || '')?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-full bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-white px-6 pt-14 pb-8 shadow-sm border-b border-gray-100 rounded-b-[3rem]">
        <div className="flex justify-between items-center mb-6">
           <div>
              <h1 className="text-3xl font-black text-gray-900 tracking-tight">Assessments</h1>
              <p className="text-xs font-bold text-orange-500 uppercase tracking-widest mt-1">Patient Clinical Results</p>
           </div>
           <div className="flex gap-2">
             <button 
               onClick={() => setShowAssignModal(true)}
               className="bg-orange-600 text-white p-3 rounded-2xl shadow-lg shadow-orange-100 flex items-center gap-2 text-xs font-bold active:scale-95 transition-all"
             >
               <Plus className="w-5 h-5" /> Assign Test
             </button>
             <button onClick={fetchData} className="p-3 bg-orange-50 text-orange-600 rounded-2xl active:rotate-180 transition-transform">
                <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
             </button>
           </div>
        </div>

        <div className="relative group">
          <input 
            type="text" 
            placeholder="Search patient or test type..."
            value={search} onChange={e => setSearch(e.target.value)}
            className="w-full bg-gray-50 border border-gray-100 rounded-[2rem] py-4 px-6 pl-14 text-sm font-bold shadow-inner focus:ring-2 focus:ring-orange-400 outline-none transition-all"
          />
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-orange-400" />
        </div>
      </div>

      {error && (
        <div className="mx-5 mt-4 bg-red-50 text-red-600 p-4 rounded-2xl text-xs font-bold border border-red-100 flex items-center gap-2">
           <AlertCircle className="w-4 h-4" /> {error}
        </div>
      )}

      {/* Test Result List */}
      <div className="px-5 mt-8">
        <div className="flex justify-between items-center mb-6">
           <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Recorded Results</h3>
           <span className="text-[10px] font-bold text-orange-600 uppercase bg-orange-50 px-3 py-1 rounded-full">
              {filtered.length} Total
           </span>
        </div>

        {loading ? (
          <div className="space-y-4">
             {[1,2,3].map(i => <div key={i} className="h-24 bg-white rounded-3xl animate-pulse" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-[2.5rem] p-16 text-center border-dashed border-2 border-gray-100">
             <div className="text-5xl mb-4 grayscale opacity-50 text-gray-200">📊</div>
             <p className="font-black text-gray-900 uppercase text-sm tracking-widest">No Assessments Yet</p>
             <p className="text-[10px] text-gray-400 mt-2 font-medium">When patients complete clinical tests, they'll appear here.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map(r => (
              <div key={r.id} className="bg-white p-5 rounded-[2.5rem] shadow-sm border border-gray-100 flex items-center group active:scale-[0.98] transition-all">
                 <div className="w-14 h-14 bg-orange-50 rounded-2xl flex items-center justify-center mr-4 group-hover:scale-110 transition-transform">
                    <Activity className={`w-7 h-7 ${r.score > 20 ? 'text-red-500' : r.score > 10 ? 'text-orange-500' : 'text-green-500'}`} />
                 </div>
                 <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                       <h4 className="font-black text-gray-900 text-sm truncate">{r.patientName || r.patient_name || 'Anonymous Patient'}</h4>
                       <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${r.score > 15 ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                          Score: {r.score}
                       </span>
                    </div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">
                      {r.testName || r.test_name || 'Assessment'}
                    </p>
                    <div className="flex items-center gap-1 text-[9px] text-gray-300 font-bold mt-1 uppercase">
                       {new Date(r.date || r.createdAt).toLocaleDateString()}
                    </div>
                 </div>
                 <ChevronRight className="w-5 h-5 text-gray-200 group-hover:text-orange-500 transition-colors" />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Summary Stat */}
      {!loading && filtered.length > 0 && (
         <div className="px-5 mt-10 mb-20">
            <div className="bg-gradient-to-br from-orange-500 to-red-600 p-8 rounded-[3rem] text-white shadow-xl shadow-orange-100 flex items-center justify-between">
               <div>
                  <h4 className="text-3xl font-black">{Math.round(filtered.reduce((a,b)=>a+(b.score||0), 0) / filtered.length)}</h4>
                  <p className="text-[10px] font-bold uppercase tracking-widest opacity-80 mt-1">Avg. Severity Score</p>
               </div>
               <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md">
                  <FileText className="w-6 h-6" />
               </div>
            </div>
         </div>
      )}

      {/* Assign Test Modal */}
      {showAssignModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 backdrop-blur-md bg-black/40 animate-fade-in">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] overflow-hidden shadow-2xl animate-scale-up">
            <div className="bg-orange-600 p-8 text-white relative">
              <h3 className="text-2xl font-black tracking-tight">Assign Assessment</h3>
              <p className="text-orange-100 text-xs font-bold uppercase mt-1 tracking-widest">Select patient and test type</p>
              <button 
                onClick={() => setShowAssignModal(false)}
                className="absolute top-8 right-8 text-white/60 hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <form onSubmit={handleAssign} className="p-8 space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Select Patient</label>
                <select 
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 px-5 text-sm font-bold focus:ring-2 focus:ring-orange-400 outline-none appearance-none"
                  value={assignData.patientId}
                  onChange={e => setAssignData({...assignData, patientId: e.target.value})}
                  required
                >
                  <option value="">Choose a patient...</option>
                  {patients.map(p => (
                    <option key={p.id} value={p.id}>{p.name} (#{p.id})</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Assessment Type</label>
                <select 
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 px-5 text-sm font-bold focus:ring-2 focus:ring-orange-400 outline-none appearance-none"
                  value={assignData.testName}
                  onChange={e => setAssignData({...assignData, testName: e.target.value})}
                  required
                >
                  <option value="PHQ-9">PHQ-9 (Depression)</option>
                  <option value="GAD-7">GAD-7 (Anxiety)</option>
                  <option value="Mood Check">Daily Mood Check</option>
                  <option value="Sleep Quality">Sleep Quality Test</option>
                </select>
              </div>

              {success ? (
                <div className="bg-green-50 text-green-600 p-4 rounded-2xl flex items-center justify-center gap-2 font-black text-xs uppercase tracking-widest">
                  <CheckCircle className="w-4 h-4" /> {success}
                </div>
              ) : (
                <button 
                  type="submit"
                  disabled={assigning}
                  className="w-full bg-orange-600 text-white py-4 rounded-2xl font-black text-sm uppercase tracking-widest shadow-lg shadow-orange-100 active:scale-95 transition-all disabled:opacity-50"
                >
                  {assigning ? 'Assigning...' : 'Assign Assessment'}
                </button>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

