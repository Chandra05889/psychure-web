import React, { useState, useEffect } from 'react';
import { 
  PlayCircle, RefreshCw, VideoOff, MoreVertical, 
  UserCheck, Calendar, Bookmark, Info
} from 'lucide-react';
import { getMyVideos, getImageUrl, getVideoUrl } from '../../services/api';

const VideoRow = ({ video, onPlay }) => {
  const formatDate = (dateString) => {
    return dateString ? dateString.substring(0, 10) : '';
  };

  return (
    <div className="mx-4 mb-4 bg-white rounded-3xl p-4 shadow-sm border border-gray-100 flex flex-col space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div 
        onClick={() => onPlay(video)}
        className="relative h-48 w-full bg-gray-100 rounded-2xl overflow-hidden cursor-pointer group active:scale-[0.99] transition-transform"
      >
        {video.thumbnailUrl ? (
          <img src={getImageUrl(video.thumbnailUrl)} className="w-full h-full object-cover" alt={video.title} />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-teal-50">
            <PlayCircle className="w-16 h-16 text-teal-200" />
          </div>
        )}
        
        {/* Play Icon Overlay */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-16 h-16 bg-black/10 backdrop-blur-sm rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
             <PlayCircle className="w-14 h-14 text-white fill-teal-600/90" />
          </div>
        </div>

        {/* Category Badge */}
        {video.category && (
          <div className="absolute top-4 left-4">
             <span className="bg-teal-600 text-white text-[10px] font-black px-3 py-1.5 rounded-lg shadow-sm uppercase tracking-widest">
               {video.category}
             </span>
          </div>
        )}
      </div>

      <div className="px-1 pb-1 space-y-2">
        <h4 className="text-xl font-black text-gray-900 leading-tight">
          {video.title}
        </h4>
        
        {video.description && (
          <p className="text-sm text-gray-500 font-medium line-clamp-2 leading-relaxed">
            {video.description}
          </p>
        )}

        <div className="pt-2 flex flex-col space-y-2">
          {video.doctorName && (
            <div className="flex items-center text-blue-600 space-x-2">
              <UserCheck className="w-3.5 h-3.5" />
              <span className="text-[10px] font-black uppercase tracking-widest">By {video.doctorName}</span>
            </div>
          )}
          
          <div className="flex items-center justify-between text-teal-600/60">
            <div className="flex items-center space-x-2">
               <Calendar className="w-3.5 h-3.5" />
               <span className="text-[10px] font-black uppercase tracking-widest">Uploaded: {formatDate(video.upload_date || video.uploadDate)}</span>
            </div>
            <button className="p-2 text-gray-300 hover:text-teal-600 transition-colors">
               <Bookmark className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default function CalmScreen() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchVideos = async () => {
    setLoading(true);
    setError('');
    const res = await getMyVideos();
    if (res.status === 'success') {
      setVideos(res.data);
    } else {
      setError(res.message);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchVideos();
  }, []);

  const handlePlay = (video) => {
    const videoUrl = getVideoUrl(video.url);
    window.open(videoUrl, '_blank');
  };

  return (
    <div className="min-h-full bg-gray-50 pb-32">
      {/* Header */}
      <div className="px-6 pt-14 pb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">Educational Videos</h1>
          <p className="text-[10px] text-teal-600 font-black uppercase tracking-[0.2em] mt-1">Healing Insights</p>
        </div>
        <button 
          onClick={fetchVideos}
          className="p-3.5 bg-white rounded-2xl shadow-sm active:scale-95 transition-all text-teal-600 border border-gray-100"
        >
          <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {loading && videos.length === 0 ? (
        <div className="flex flex-col items-center justify-center pt-24 text-gray-300">
           <RefreshCw className="w-10 h-10 animate-spin mb-4" />
           <p className="text-[10px] font-black uppercase tracking-widest">Gathering wellness library...</p>
        </div>
      ) : videos.length === 0 ? (
        <div className="px-10 pt-24 text-center flex flex-col items-center">
           <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-8">
              <VideoOff className="w-10 h-10 text-gray-300" />
           </div>
           <h2 className="text-2xl font-black text-gray-900 mb-3">No Educational Videos Available</h2>
           <p className="text-sm text-gray-500 font-medium leading-relaxed max-w-[280px]">
             Your healthcare provider hasn't assigned any educational videos to your profile yet.
           </p>
           <button 
             onClick={fetchVideos}
             className="mt-10 bg-white border border-gray-100 text-gray-600 font-black px-10 py-4 rounded-2xl shadow-sm active:scale-95 transition-all text-xs uppercase tracking-widest"
           >
             Refresh Library
           </button>
        </div>
      ) : (
        <div className="w-full">
           {videos.map(v => (
             <VideoRow key={v.id} video={v} onPlay={handlePlay} />
           ))}
        </div>
      )}

      {error && (
        <div className="mx-6 p-6 bg-red-50 border border-red-100 rounded-[2rem] text-center">
           <Info className="w-8 h-8 text-red-400 mx-auto mb-3" />
           <h3 className="text-red-900 font-black text-sm uppercase tracking-widest mb-1">Connection Issue</h3>
           <p className="text-red-600 text-xs font-medium">{error}</p>
           <button 
             onClick={fetchVideos}
             className="mt-6 bg-red-500 text-white font-black px-8 py-3 rounded-xl text-[10px] uppercase tracking-widest shadow-lg shadow-red-100"
           >
             Try Again
           </button>
        </div>
      )}
    </div>
  );
}
