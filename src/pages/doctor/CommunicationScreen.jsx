import React, { useState, useEffect } from 'react';
import { Send, Plus, Search, Trash2, MessageSquare, RefreshCw, X, AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getAllPatients, getSentMessages, sendDoctorMessage, deleteMessage } from '../../services/api';

export default function CommunicationScreen() {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [newMsg, setNewMsg] = useState({ patientId: '', title: '', message: '', type: 'general' });

  const fetchData = async () => {
    setLoading(true);
    setError('');
    const [patRes, msgRes] = await Promise.all([
      getAllPatients(),
      getSentMessages()
    ]);

    if (patRes.status === 'success') setPatients(patRes.data || []);
    if (msgRes.status === 'success') setMessages(msgRes.data || []);
    else if (msgRes.status === 'error') setError(msgRes.message);
    
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMsg.patientId || !newMsg.message) {
      setError('Please select a patient and enter a message');
      return;
    }
    
    setSubmitting(true);
    const res = await sendDoctorMessage({
      patient_id: parseInt(newMsg.patientId),
      title: newMsg.title,
      message: newMsg.message,
      message_type: newMsg.type
    });

    if (res.status === 'success') {
      setShowModal(false);
      setNewMsg({ patientId: '', title: '', message: '', type: 'general' });
      fetchData();
    } else {
      setError(res.message);
    }
    setSubmitting(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this message?')) return;
    const res = await deleteMessage(id);
    if (res.status === 'success') fetchData();
    else setError(res.message);
  };

  return (
    <div className="min-h-full bg-gray-50 pb-10">
      {/* Header */}
      <div className="bg-white px-6 pt-14 pb-8 shadow-sm border-b border-gray-100 rounded-b-[3rem]">
        <div className="flex justify-between items-center">
           <div>
              <h1 className="text-3xl font-black text-gray-900 tracking-tight">Direct Messages</h1>
              <p className="text-xs font-bold text-blue-600 uppercase tracking-widest mt-1">Professional Communication</p>
           </div>
           <button 
             onClick={() => setShowModal(true)}
             className="bg-blue-600 text-white p-4 rounded-3xl shadow-xl shadow-blue-100 active:scale-95 transition-all"
           >
             <Plus className="w-6 h-6" />
           </button>
        </div>
      </div>

      {error && (
        <div className="mx-5 mt-4 bg-red-50 text-red-600 p-4 rounded-2xl text-xs font-bold border border-red-100 flex items-center gap-2">
           <AlertCircle className="w-4 h-4" /> {error}
        </div>
      )}

      {/* Messages List */}
      <div className="px-5 mt-8">
        <div className="flex justify-between items-center mb-6">
           <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Sent History</h3>
           <button onClick={fetchData} className="text-gray-400"><RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /></button>
        </div>

        {loading ? (
          <div className="space-y-4">
             {[1,2,3].map(i => <div key={i} className="h-24 bg-white rounded-3xl animate-pulse" />)}
          </div>
        ) : messages.length === 0 ? (
          <div className="bg-white rounded-[2.5rem] p-12 text-center border-dashed border-2 border-gray-100">
             <div className="text-5xl mb-4 text-gray-200">✉️</div>
             <p className="font-black text-gray-900 uppercase text-sm tracking-widest">No Sent Messages</p>
             <p className="text-xs text-gray-400 mt-2">Start communicating with your patients directly.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((msg) => (
              <div key={msg.id} className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-gray-100 group">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center space-x-2">
                    <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-wider ${
                      msg.messageType === 'motivation' ? 'bg-orange-100 text-orange-600' : 
                      msg.messageType === 'followup' ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {msg.messageType || 'general'}
                    </span>
                    {msg.status === 'Approved' && (
                      <span className="bg-green-100 text-green-600 text-[9px] font-black px-2 py-1 rounded-md uppercase">Approved</span>
                    )}
                  </div>
                  <span className="text-[10px] text-gray-400 font-bold uppercase">{new Date(msg.createdAt).toLocaleDateString()}</span>
                </div>

                <div className="mb-4">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-tighter">To: {msg.patient_name || msg.patientName || 'Unknown Patient'}</p>
                  {msg.title && <h2 className="text-lg font-black text-gray-900 mt-1">{msg.title}</h2>}
                  <p className="text-gray-600 mt-2 text-sm leading-relaxed">{msg.message}</p>
                </div>

                {msg.latest_reply && (
                  <div className="bg-green-50/50 p-4 rounded-2xl border border-green-100 mt-4">
                    <div className="flex items-start">
                       <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-600 mr-3 shrink-0">
                          <MessageSquare className="w-4 h-4" />
                       </div>
                       <div>
                          <p className="text-[10px] font-black text-green-800 uppercase tracking-tighter">Patient Replied</p>
                          <p className="text-sm text-green-700 mt-0.5">{msg.latest_reply}</p>
                       </div>
                    </div>
                  </div>
                )}

                <div className="flex justify-end mt-4 pt-4 border-t border-gray-50">
                   <button 
                     onClick={() => handleDelete(msg.id)}
                     className="text-gray-300 p-2 hover:bg-red-50 hover:text-red-500 rounded-xl transition-colors"
                   >
                     <Trash2 className="w-5 h-5" />
                   </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-lg rounded-[3rem] p-8 shadow-2xl animate-in slide-in-from-bottom-10 duration-400 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-8">
               <div>
                  <h2 className="text-2xl font-black text-gray-900 tracking-tight">Compose</h2>
                  <p className="text-[10px] font-black text-blue-600 uppercase mt-1">Direct Patient Contact</p>
               </div>
               <button onClick={() => setShowModal(false)} className="p-3 bg-gray-100 rounded-2xl">
                  <X className="w-5 h-5" />
               </button>
            </div>

            <form onSubmit={handleSend} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-gray-400 uppercase ml-4 tracking-widest">Recipient</label>
                <select 
                  value={newMsg.patientId}
                  onChange={(e) => setNewMsg({...newMsg, patientId: e.target.value})}
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 px-6 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-400"
                  required
                >
                  <option value="">Select Patient</option>
                  {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-gray-400 uppercase ml-4 tracking-widest">Message Type</label>
                <select 
                  value={newMsg.type}
                  onChange={(e) => setNewMsg({...newMsg, type: e.target.value})}
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 px-6 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-400"
                >
                  <option value="general">General Advice</option>
                  <option value="motivation">Motivation</option>
                  <option value="followup">Follow-up</option>
                  <option value="suggestion">Suggestion</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-gray-400 uppercase ml-4 tracking-widest">Subject</label>
                <input 
                  type="text" 
                  value={newMsg.title}
                  onChange={(e) => setNewMsg({...newMsg, title: e.target.value})}
                  placeholder="Subject (optional)"
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 px-6 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-400"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-gray-400 uppercase ml-4 tracking-widest">Message</label>
                <textarea 
                  value={newMsg.message}
                  onChange={(e) => setNewMsg({...newMsg, message: e.target.value})}
                  placeholder="Write your advice here..."
                  rows={4}
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 px-6 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-400 resize-none"
                  required
                />
              </div>

              <button 
                type="submit" 
                disabled={submitting}
                className="w-full bg-blue-600 text-white font-black py-5 rounded-3xl shadow-xl shadow-blue-100 mt-4 active:scale-95 disabled:opacity-50 transition-all"
              >
                {submitting ? 'SENDING...' : 'SEND MESSAGE'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
