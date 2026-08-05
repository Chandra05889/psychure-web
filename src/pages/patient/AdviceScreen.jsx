import React, { useState, useEffect } from 'react';
import { MessageCircle, Calendar, ExternalLink, ThumbsUp, HelpCircle, RefreshCw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getMyRecommendations } from '../../services/api';

export default function AdviceScreen() {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRecommendations = async () => {
    setLoading(true);
    const res = await getMyRecommendations();
    if (res.status === 'success') {
      setRecommendations(res.data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchRecommendations();
  }, []);

  return (
    <div className="min-h-full bg-gray-50 pb-20">
      <div className="bg-white p-6 pt-14 rounded-b-[2.5rem] shadow-sm mb-6">
        <h1 className="text-3xl font-black text-gray-900 tracking-tight">Professional Advice</h1>
        <p className="text-sm text-gray-400 font-bold uppercase mt-1">From your practitioner</p>
      </div>

      <div className="px-5 space-y-6">
        {recommendations.map((rec) => (
          <div key={rec.id} className="bg-white rounded-[2rem] p-6 shadow-sm border border-gray-100 flex flex-col">
            <div className="flex justify-between items-start mb-4">
              <span className={`px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                rec.type === 'session' ? 'bg-purple-100 text-purple-600' : 'bg-teal-100 text-teal-600'
              }`}>
                {rec.type}
              </span>
              <span className="text-[10px] text-gray-400 font-bold uppercase">{new Date(rec.created_at || rec.date || new Date()).toLocaleDateString()}</span>
            </div>

            <h2 className="text-xl font-black text-gray-900 mb-2">{rec.title}</h2>
            <p className="text-gray-600 text-sm leading-relaxed mb-6">{rec.message}</p>

            {rec.session_datetime && (
              <div className="bg-gray-50 rounded-2xl p-4 mb-6 border border-gray-100">
                <div className="flex items-center text-xs font-bold text-gray-500 uppercase mb-2">
                  <Calendar className="w-4 h-4 mr-2" /> Scheduled For
                </div>
                <p className="text-sm font-bold text-gray-900">{new Date(rec.session_datetime).toLocaleString()}</p>
                {rec.meeting_link && (
                  <a 
                    href={rec.meeting_link} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="mt-3 flex items-center justify-center bg-purple-600 text-white py-3 rounded-xl text-xs font-bold shadow-lg shadow-purple-100"
                  >
                    Join Meeting <ExternalLink className="w-3 h-3 ml-2" />
                  </a>
                )}
              </div>
            )}

            <div className="flex gap-3 border-t border-gray-50 pt-4">
              <button className="flex-1 flex items-center justify-center py-3 bg-teal-50 text-teal-600 rounded-xl text-xs font-bold hover:bg-teal-100 transition-colors">
                <ThumbsUp className="w-4 h-4 mr-2" /> Acknowledged
              </button>
              <button className="flex-1 flex items-center justify-center py-3 bg-gray-50 text-gray-400 rounded-xl text-xs font-bold hover:bg-gray-100 transition-colors">
                <HelpCircle className="w-4 h-4 mr-2" /> Need Help
              </button>
            </div>
          </div>
        ))}

        {recommendations.length === 0 && (
          <div className="text-center py-20 opacity-30">
            <MessageCircle className="w-20 h-20 mx-auto mb-4" />
            <p className="font-bold uppercase tracking-widest text-xs">No active recommendations</p>
          </div>
        )}
      </div>
    </div>
  );
}
