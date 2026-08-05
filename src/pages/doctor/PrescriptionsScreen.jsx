import React, { useState, useEffect } from 'react';
import { Pill, Plus, Search, Trash2, Clock, RefreshCw, AlertCircle, ChevronRight, User, X } from 'lucide-react';
import { getAllPatients, prescribeMedications, getAllMedicationsByDoctor, deleteMedication } from '../../services/api';

export default function PrescriptionsScreen() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showPrescribe, setShowPrescribe] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    patient_id: '',
    medication_name: '',
    dosage: '',
    frequency: 'Once Daily',
    duration: '1 week',
    instructions: '',
    notes: ''
  });

  const fetchData = async () => {
    setLoading(true);
    setError('');
    const [patRes, presRes] = await Promise.all([
      getAllPatients(),
      getAllMedicationsByDoctor()
    ]);

    if (patRes.status === 'success') setPatients(patRes.data);
    if (presRes.status === 'success') setPrescriptions(presRes.data);
    else setError(presRes.message);
    
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handlePrescribe = async (e) => {
    e.preventDefault();
    if (!form.patient_id) { setError('Please select a patient'); return; }
    
    setSubmitting(true);
    const res = await prescribeMedications(parseInt(form.patient_id), [
      {
        medicationName: form.medication_name,
        dosage: form.dosage,
        frequency: form.frequency,
        duration: form.duration,
        instructions: form.instructions,
        notes: form.notes
      }
    ]);

    if (res.status === 'success') {
      setShowPrescribe(false);
      setForm({
        patient_id: '',
        medication_name: '',
        dosage: '',
        frequency: 'Once Daily',
        duration: '1 week',
        instructions: '',
        notes: ''
      });
      fetchData();
    } else {
      setError(res.message);
    }
    setSubmitting(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this prescription?')) return;
    const res = await deleteMedication(id);
    if (res.status === 'success') fetchData();
    else setError(res.message);
  };

  const filteredPrescriptions = prescriptions.filter(p => 
    (p.medicationName || p.medication_name || '')?.toLowerCase().includes(search.toLowerCase()) ||
    (p.patientName || p.patient_name || '')?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-full bg-gray-50 pb-20">
      <div className="bg-white px-6 pt-14 pb-12 shadow-sm rounded-b-[3rem] border-b border-gray-100">
        <div className="flex justify-between items-start mb-8">
           <div>
              <h1 className="text-3xl font-black text-gray-900 tracking-tight">Prescriptions</h1>
              <p className="text-xs font-bold text-indigo-500 uppercase tracking-widest mt-1">Medication Management</p>
           </div>
           <button 
             onClick={() => setShowPrescribe(true)}
             className="bg-indigo-600 text-white p-4 rounded-3xl shadow-xl shadow-indigo-100 active:scale-95 transition-all"
           >
             <Plus className="w-6 h-6" />
           </button>
        </div>

        <div className="relative group">
           <input 
             type="text" 
             placeholder="Search prescriptions or patients..." 
             className="w-full bg-gray-50 border border-gray-100 rounded-[2rem] py-4 px-12 text-sm font-bold shadow-inner focus:ring-2 focus:ring-indigo-400 outline-none transition-all"
             value={search} onChange={e => setSearch(e.target.value)}
           />
           <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300 group-focus-within:text-indigo-400" />
        </div>
      </div>

      {error && (
        <div className="mx-5 mt-4 bg-red-50 text-red-600 p-4 rounded-2xl text-xs font-bold border border-red-100 flex items-center gap-2">
           <AlertCircle className="w-4 h-4" /> {error}
        </div>
      )}

      <div className="px-5 mt-8">
        <div className="flex justify-between items-center mb-6">
           <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest">Active Plans</h3>
           <button onClick={fetchData} className="text-gray-400"><RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /></button>
        </div>

        {loading ? (
          <div className="space-y-4">
             {[1,2,3].map(i => <div key={i} className="h-24 bg-white rounded-3xl animate-pulse" />)}
          </div>
        ) : filteredPrescriptions.length === 0 ? (
          <div className="bg-white rounded-[2.5rem] p-12 text-center border-dashed border-2 border-gray-100">
             <div className="text-5xl mb-4">💊</div>
             <p className="text-gray-900 font-black">No Active Plans</p>
             <p className="text-xs text-gray-400 mt-1">Start by prescribing medication to a patient.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredPrescriptions.map(p => (
              <div key={p.id} className="bg-white p-5 rounded-[2.5rem] shadow-sm border border-gray-100 flex items-center group">
                 <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center mr-4 group-hover:rotate-6 transition-transform">
                    <Pill className="w-7 h-7 text-indigo-500" />
                 </div>
                 <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-gray-900 text-base truncate">{p.medicationName || p.medication_name}</h4>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mt-1">{p.patientName || p.patient_name} · {p.dosage}</p>
                 </div>
                 <button 
                   onClick={() => handleDelete(p.id)}
                   className="p-3 bg-gray-50 text-gray-300 rounded-2xl hover:bg-red-50 hover:text-red-500 transition-colors"
                 >
                    <Trash2 className="w-5 h-5" />
                 </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {showPrescribe && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
           <div className="bg-white w-full max-w-md rounded-[3rem] p-8 shadow-2xl animate-in slide-in-from-bottom-10 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-8">
                 <div>
                    <h2 className="text-2xl font-black text-gray-900 tracking-tight">Prescribe</h2>
                    <p className="text-[10px] font-black text-indigo-500 uppercase mt-1">Direct to Patient</p>
                 </div>
                 <button onClick={() => setShowPrescribe(false)} className="p-3 bg-gray-100 rounded-2xl">
                    <X className="w-5 h-5" />
                 </button>
              </div>

              <form onSubmit={handlePrescribe} className="space-y-4">
                 <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase ml-4 tracking-widest">Select Patient</label>
                    <select 
                      className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-bold outline-none focus:ring-2 focus:ring-indigo-400"
                      value={form.patient_id} onChange={e => setForm({...form, patient_id: e.target.value})}
                      required
                    >
                       <option value="">Choose a Patient</option>
                       {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                 </div>

                 <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase ml-4 tracking-widest">Medication Name</label>
                    <input 
                      placeholder="e.g. Sertraline" required
                      className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-bold outline-none focus:ring-2 focus:ring-indigo-400"
                      value={form.medication_name} onChange={e => setForm({...form, medication_name: e.target.value})}
                    />
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                       <label className="text-[10px] font-black text-gray-400 uppercase ml-4 tracking-widest">Dosage</label>
                       <input 
                        placeholder="e.g. 50mg" required
                        className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-bold outline-none focus:ring-2 focus:ring-indigo-400"
                        value={form.dosage} onChange={e => setForm({...form, dosage: e.target.value})}
                       />
                    </div>
                    <div className="space-y-1">
                       <label className="text-[10px] font-black text-gray-400 uppercase ml-4 tracking-widest">Duration</label>
                       <input 
                        placeholder="e.g. 1 month" required
                        className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-bold outline-none focus:ring-2 focus:ring-indigo-400"
                        value={form.duration} onChange={e => setForm({...form, duration: e.target.value})}
                       />
                    </div>
                 </div>

                 <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase ml-4 tracking-widest">Instructions</label>
                    <textarea 
                      placeholder="Take after breakfast..."
                      className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-bold outline-none focus:ring-2 focus:ring-indigo-400 min-h-[100px]"
                      value={form.instructions} onChange={e => setForm({...form, instructions: e.target.value})}
                    />
                 </div>

                 <button 
                  type="submit" 
                  disabled={submitting}
                  className="w-full bg-indigo-600 text-white font-black py-5 rounded-3xl shadow-xl shadow-indigo-100 mt-4 active:scale-95 disabled:opacity-50 transition-all font-bold uppercase tracking-widest"
                 >
                    {submitting ? 'SENDING...' : 'SEND PRESCRIPTION'}
                 </button>
              </form>
           </div>
        </div>
      )}
    </div>
  );
}
