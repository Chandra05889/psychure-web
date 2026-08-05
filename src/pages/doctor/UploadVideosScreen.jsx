import React, { useState, useEffect, useRef } from 'react';
import { Video, Plus, Trash2, Globe, Lock, Play, RefreshCw, X, Link as LinkIcon, Upload, CheckCircle, AlertCircle, PlayCircle } from 'lucide-react';
import { getAllVideos, getAllPatients, getVideoUrl, uploadVideoFile, addVideoByUrl, deleteVideo } from '../../services/api';
import VideoPlayer from '../../components/VideoPlayer';

export default function UploadVideosScreen() {
  const [videos, setVideos] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [activeVideo, setActiveVideo] = useState(null);
  const [uploadMode, setUploadMode] = useState('url'); // 'url' or 'file'
  const [form, setForm] = useState({ title: '', category: 'Meditation', url: '', description: '', patientId: '' });
  const [selectedFile, setSelectedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const fileInputRef = useRef(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [vidRes, patRes] = await Promise.all([
        getAllVideos(),
        getAllPatients()
      ]);
      
      if (vidRes.status === 'success') setVideos(vidRes.data);
      if (patRes.status === 'success') setPatients(patRes.data || []);
    } catch (err) {
      console.error('Fetch error:', err);
    }
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('video/')) {
        setError('Please select a valid video file');
        return;
      }
      setSelectedFile(file);
      setError('');
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsUploading(true);

    let res;
    if (uploadMode === 'url') {
      res = await addVideoByUrl({
        title: form.title,
        url: form.url,
        category: form.category,
        description: form.description,
        patientId: form.patientId || null
      });
    } else {
      if (!selectedFile) {
        setError('Please select a video file to upload');
        setIsUploading(false);
        return;
      }
      const formData = new FormData();
      formData.append('title', form.title);
      formData.append('category', form.category);
      formData.append('description', form.description || '');
      formData.append('patientId', form.patientId || '');
      formData.append('video_file', selectedFile);
      res = await uploadVideoFile(formData);
    }

    if (res.status === 'success') {
      setSuccess('Video added successfully!');
      setShowAdd(false);
      setForm({ title: '', category: 'Meditation', url: '', description: '', patientId: '' });
      setSelectedFile(null);
      fetchData();
    } else {
      setError(res.message);
    }
    setIsUploading(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this video?')) return;
    const res = await deleteVideo(id);
    if (res.status === 'success') {
      setVideos(videos.filter(v => (v._id || v.id) !== id));
      setSuccess('Video deleted successfully');
    } else {
      setError(res.message);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50 pb-32 scroll-smooth">
      {/* Header */}
      <div className="bg-white px-6 pt-14 pb-6 shadow-sm flex justify-between items-center rounded-b-[2rem] border-b border-gray-100">
        <div>
           <h1 className="text-2xl font-black text-gray-900 tracking-tight">Media Library</h1>
           <p className="text-[10px] font-black text-blue-600 uppercase tracking-widest mt-1">Healing Content</p>
        </div>
        <button 
          onClick={() => setShowAdd(true)}
          className="bg-blue-600 text-white p-3 rounded-2xl shadow-lg shadow-blue-100 active:scale-95 transition-all"
        >
          <Plus className="w-6 h-6" />
        </button>
      </div>

      {/* Success/Error Messages */}
      {(error || success) && (
        <div className={`mx-5 mt-4 p-4 rounded-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2 duration-300 ${
          error ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-green-50 text-green-600 border border-green-100'
        }`}>
          {error ? <AlertCircle className="w-5 h-5" /> : <CheckCircle className="w-5 h-5" />}
          <span className="text-xs font-bold uppercase tracking-wide">{error || success}</span>
          <button onClick={() => { setError(''); setSuccess(''); }} className="ml-auto"><X className="w-4 h-4 opacity-50" /></button>
        </div>
      )}

      {/* Stats */}
      <div className="px-5 mt-6 flex gap-4">
         <div className="flex-1 bg-white p-5 rounded-[2rem] border border-gray-100 shadow-sm">
            <div className="text-2xl font-black text-gray-900">{videos.length}</div>
            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mt-1">Total Videos</div>
         </div>
         <div className="flex-1 bg-blue-600 p-5 rounded-[2rem] shadow-lg shadow-blue-100">
            <div className="text-2xl font-black text-white">
               {videos.filter(v => !v.patientId).length}
            </div>
            <div className="text-[10px] font-bold text-blue-100 uppercase tracking-wider mt-1">Global Access</div>
         </div>
      </div>

      {/* Video Player Modal */}
      {activeVideo && (
        <VideoPlayer 
          url={getVideoUrl(activeVideo.url)} 
          title={activeVideo.title} 
          onClose={() => setActiveVideo(null)} 
        />
      )}

      {/* Video List */}
      <div className="px-5 mt-8">
        <div className="flex justify-between items-center mb-6">
           <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest">Library Records</h3>
           <button onClick={fetchData} className="text-blue-600 p-2 bg-blue-50 rounded-xl">
             <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
           </button>
        </div>

        {loading ? (
          <div className="space-y-4">
             {[1,2,3].map(i => <div key={i} className="h-24 bg-white rounded-[2rem] animate-pulse" />)}
          </div>
        ) : videos.length === 0 ? (
          <div className="bg-white rounded-[3rem] p-16 text-center border-2 border-dashed border-gray-100 flex flex-col items-center">
             <div className="w-24 h-24 bg-blue-50 rounded-full flex items-center justify-center mb-6">
                <Video className="w-10 h-10 text-blue-300" />
             </div>
             <p className="font-black text-gray-900 uppercase text-sm tracking-widest">No Library Records</p>
             <p className="text-[10px] text-gray-400 mt-2 max-w-[240px] mx-auto font-medium">Upload meditation or therapy videos for your patients to access. You can upload local files or add YouTube/Vimeo links.</p>
             <button 
               onClick={() => setShowAdd(true)}
               className="mt-8 px-10 py-4 bg-blue-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-blue-50 active:scale-95 transition-all"
             >
               Add First Video
             </button>
          </div>
        ) : (
          <div className="space-y-4">
            {videos.map(v => (
              <div key={v._id || v.id} className="bg-white p-5 rounded-[2.5rem] shadow-sm border border-gray-100 group transition-all hover:shadow-md">
                <div className="flex items-center">
                  <div 
                    onClick={() => setActiveVideo(v)}
                    className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mr-4 relative overflow-hidden group-hover:scale-105 transition-transform border border-blue-100 cursor-pointer"
                  >
                     {v.thumbnailUrl 
                       ? <img src={v.thumbnailUrl} className="w-full h-full object-cover" alt="thumb" /> 
                       : <PlayCircle className="w-8 h-8 text-blue-600 z-10" />}
                     <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                        <Play className="w-5 h-5 text-white opacity-0 group-hover:opacity-100 transition-opacity fill-white" />
                     </div>
                  </div>
                  <div className="flex-1 min-w-0" onClick={() => setActiveVideo(v)}>
                    <h4 className="font-black text-gray-900 text-sm truncate cursor-pointer">{v.title}</h4>
                    <div className="flex items-center gap-2 mt-1">
                       <span className="bg-blue-50 text-blue-600 font-black text-[9px] px-2 py-0.5 rounded-full uppercase tracking-widest">{v.category || 'Meditation'}</span>
                       <span className="w-1 h-1 bg-gray-200 rounded-full" />
                       <span className="text-[10px] font-bold text-gray-400 uppercase">
                          {v.patientId ? `Private: ${v.patientId?.name || 'Assigned'}` : 'Public'}
                       </span>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleDelete(v._id || v.id)}
                    className="p-3 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-2xl transition-all"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-300">
           <div className="bg-white w-full max-w-md rounded-[2.5rem] p-8 shadow-2xl animate-in slide-in-from-bottom-10 duration-400">
              <div className="flex justify-between items-center mb-8">
                 <div>
                   <h2 className="text-2xl font-black text-gray-900 tracking-tight leading-none">Add Video</h2>
                   <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-2 px-1">Content Management</p>
                 </div>
                 <button onClick={() => setShowAdd(false)} className="p-2 bg-gray-50 rounded-full hover:bg-gray-100 transition-colors">
                   <X className="w-5 h-5 text-gray-400" />
                 </button>
              </div>

              <div className="flex gap-2 mb-8 bg-gray-50 p-1.5 rounded-2xl">
                 <button 
                   onClick={() => setUploadMode('url')}
                   className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase transition-all flex items-center justify-center gap-2 ${uploadMode === 'url' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400'}`}
                 >
                    <LinkIcon className="w-4 h-4" /> URL Link
                 </button>
                 <button 
                   onClick={() => setUploadMode('file')}
                   className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase transition-all flex items-center justify-center gap-2 ${uploadMode === 'file' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400'}`}
                 >
                    <Upload className="w-4 h-4" /> Local File
                 </button>
              </div>

              <form onSubmit={handleAdd} className="space-y-4">
                 <div className="space-y-1">
                   <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-4">Title</label>
                   <input 
                     placeholder="e.g. Morning Meditation" required 
                     className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-400 transition-all"
                     value={form.title} onChange={e => setForm({...form, title: e.target.value})}
                   />
                 </div>

                 <div className="space-y-1">
                   <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-4">Category</label>
                   <select 
                     className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-400 transition-all appearance-none"
                     value={form.category} onChange={e => setForm({...form, category: e.target.value})}
                   >
                      <option>Meditation</option>
                      <option>Therapy</option>
                      <option>Sleep</option>
                      <option>Focus</option>
                   </select>
                 </div>

                 <div className="space-y-1">
                    <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-4 px-1">Assign to Patient</label>
                    <select 
                      className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-400 transition-all appearance-none"
                      value={form.patientId} onChange={e => setForm({...form, patientId: e.target.value})}
                    >
                       <option value="">Global (All Patients)</option>
                       {patients.map(p => (
                         <option key={p._id || p.id} value={p._id || p.id}>{p.name}</option>
                       ))}
                    </select>
                 </div>

                 {uploadMode === 'url' ? (
                   <div className="space-y-1">
                     <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-4">Source URL</label>
                     <input 
                       placeholder="https://youtube.com/..." required 
                       className="w-full bg-gray-50 border border-gray-100 rounded-2xl p-4 text-sm font-bold outline-none focus:ring-2 focus:ring-blue-400 transition-all"
                       value={form.url} onChange={e => setForm({...form, url: e.target.value})}
                     />
                   </div>
                 ) : (
                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-4">Video File</label>
                      <div 
                        onClick={() => fileInputRef.current.click()}
                        className={`w-full h-36 border-2 border-dashed rounded-[2rem] flex flex-col items-center justify-center cursor-pointer transition-all hover:bg-blue-50/50 ${
                          selectedFile ? 'border-blue-400 bg-blue-50' : 'border-gray-100 bg-gray-50'
                        }`}
                      >
                         <input 
                           type="file" 
                           ref={fileInputRef} 
                           onChange={handleFileChange} 
                           className="hidden" 
                           accept="video/*" 
                         />
                         {selectedFile ? (
                           <>
                             <CheckCircle className="w-8 h-8 text-blue-600 mb-2" />
                             <span className="text-[10px] font-black text-blue-600 uppercase truncate px-4 max-w-full">
                               {selectedFile.name}
                             </span>
                           </>
                         ) : (
                           <>
                             <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm mb-3">
                               <Upload className="w-6 h-6 text-gray-400" />
                             </div>
                             <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Click to browse file</span>
                             <span className="text-[8px] text-gray-300 mt-1 uppercase font-bold">MP4, MOV up to 50MB</span>
                           </>
                         )}
                      </div>
                    </div>
                 )}
                 <button 
                   type="submit" 
                   disabled={isUploading}
                   className="w-full bg-blue-600 text-white font-black py-4 rounded-2xl shadow-xl shadow-blue-100 active:scale-[0.98] transition-all disabled:opacity-50 flex justify-center items-center gap-2 mt-4"
                 >
                    {isUploading ? (
                      <>
                        <RefreshCw className="w-5 h-5 animate-spin" />
                        <span>PROCESSING...</span>
                      </>
                    ) : (
                      'SAVE VIDEO RECORD'
                    )}
                 </button>
              </form>
           </div>
        </div>
      )}
    </div>
  );
}
