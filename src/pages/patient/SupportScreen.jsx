import React, { useState, useEffect } from 'react';
import { 
  Pill, CheckCircle2, RefreshCw, Clock, 
  UserCheck, StickyNote, Calendar 
} from 'lucide-react';
import { getMyMedications, markMedicationTaken } from '../../services/api';

const MedicationRow = ({ medication, onToggle }) => {
  const formatDate = (dateString) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    } catch (e) {
      return dateString;
    }
  };

  return (
    <div className="bg-white mx-4 rounded-3xl p-5 mb-4 shadow-sm border border-gray-100 flex flex-col space-y-4">
      <div className="flex items-center space-x-4">
        <div className="w-12 h-12 bg-teal-50 rounded-full flex items-center justify-center border border-teal-100">
          <Pill className="w-6 h-6 text-teal-600 fill-teal-100" />
        </div>
        
        <div className="flex-1 min-w-0">
          <h4 className="font-bold text-gray-900 text-lg truncate">
            {medication.medicationName}
          </h4>
          <p className="text-[11px] text-gray-500 font-bold uppercase tracking-tight">
            {medication.dosage} • {medication.duration || 'Daily'}
          </p>
        </div>

        <button 
          onClick={() => onToggle(medication)}
          className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all ${
            medication.isTaken ? 'bg-green-500 border-green-500 shadow-lg shadow-green-100' : 'border-gray-200'
          }`}
        >
          {medication.isTaken && <CheckCircle2 className="w-6 h-6 text-white" />}
        </button>
      </div>

      {medication.instructions && (
        <div className="bg-teal-50/50 p-3 rounded-xl border border-teal-50">
          <p className="text-[11px] text-teal-800 font-medium leading-relaxed">
            {medication.instructions}
          </p>
        </div>
      )}

      {medication.notes && (
        <div className="flex items-start space-x-2">
          <StickyNote className="w-3.5 h-3.5 text-orange-400 mt-0.5" />
          <p className="text-[11px] text-orange-500 font-bold">
            {medication.notes}
          </p>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2 text-gray-400">
          <UserCheck className="w-3.5 h-3.5" />
          <span className="text-[10px] font-bold uppercase tracking-tight">
            {medication.doctor_name || medication.doctorName ? `Dr. ${(medication.doctor_name || medication.doctorName).replace(/^Dr\.\s*/i, '')}` : 'Prescribing Doctor'}
          </span>
        </div>
        {medication.prescribedDate && (
          <div className="flex items-center space-x-1.5 text-gray-400">
             <Calendar className="w-3.5 h-3.5" />
             <span className="text-[10px] font-bold">
               {formatDate(medication.prescribedDate)}
             </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default function SupportScreen() {
  const [meds, setMeds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchMeds = async () => {
    setLoading(true);
    const res = await getMyMedications();
    if (res.status === 'success') {
      setMeds(res.data);
    } else {
      setError(res.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchMeds();
  }, []);

  const handleToggle = async (med) => {
    const res = await markMedicationTaken(med.id);
    if (res.status === 'success') {
      setMeds(prev => prev.map(m => m.id === med.id ? { ...m, isTaken: !m.isTaken } : m));
    }
  };

  return (
    <div className="min-h-full bg-gray-50 pb-32">
      {/* Header (Matching iOS Navi Title) */}
      <div className="px-6 pt-14 pb-8 flex items-center justify-between">
        <h1 className="text-3xl font-black text-gray-900 tracking-tight">Medications</h1>
        <button 
          onClick={fetchMeds}
          className="p-3 bg-white rounded-2xl shadow-sm active:scale-95 transition-all text-teal-600 border border-gray-100"
        >
          <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {loading && meds.length === 0 ? (
        <div className="flex flex-col items-center justify-center pt-20 text-gray-300">
           <RefreshCw className="w-8 h-8 animate-spin mb-4" />
           <span className="text-xs font-black uppercase tracking-widest">Loading Support...</span>
        </div>
      ) : meds.length === 0 ? (
        <div className="flex flex-col items-center justify-center pt-20 px-10 text-center">
           <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-6">
              <Pill className="w-10 h-10 text-gray-300" />
           </div>
           <h3 className="text-xl font-bold text-gray-900 mb-2">No medications for today</h3>
           <p className="text-xs text-gray-400 font-medium max-w-xs">
             Your practitioner hasn't assigned any medications yet. Check back later or contact your doctor.
           </p>
           <button 
             onClick={fetchMeds}
             className="mt-8 text-teal-600 font-black text-sm uppercase tracking-widest bg-teal-50 px-8 py-3 rounded-2xl active:scale-95 transition-all"
           >
             Refresh
           </button>
        </div>
      ) : (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          {meds.map(med => (
            <MedicationRow key={med.id} medication={med} onToggle={handleToggle} />
          ))}
        </div>
      )}

      {error && (
        <div className="mx-6 mt-4 p-4 bg-red-50 text-red-500 rounded-2xl text-[10px] font-black uppercase border border-red-100">
          Sync Error: {error}
        </div>
      )}
    </div>
  );
}
