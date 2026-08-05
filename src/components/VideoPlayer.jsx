import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize, X, RefreshCw, Loader2, AlertCircle } from 'lucide-react';

export default function VideoPlayer({ url, title, onClose }) {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const controlsTimeoutRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      const p = (video.currentTime / video.duration) * 100;
      setProgress(p || 0);
    };

    const handleWaiting = () => setIsLoading(true);
    const handleCanPlay = () => {
      setIsLoading(false);
      setHasError(false);
    };
    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleError = (e) => {
      console.error('Video Playback Error:', e);
      setHasError(true);
      setIsLoading(false);
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('waiting', handleWaiting);
    video.addEventListener('canplay', handleCanPlay);
    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);
    video.addEventListener('error', handleError);

    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('waiting', handleWaiting);
      video.removeEventListener('canplay', handleCanPlay);
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
      video.removeEventListener('error', handleError);
    };
  }, [url]);

  const handleRetry = () => {
    setHasError(false);
    setIsLoading(true);
    if (videoRef.current) {
      videoRef.current.load();
      videoRef.current.play().catch(console.error);
    }
  };

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play().catch(console.error);
    } else {
      videoRef.current.pause();
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleFullscreen = () => {
    if (!videoRef.current) return;
    if (videoRef.current.requestFullscreen) {
      videoRef.current.requestFullscreen();
    } else if (videoRef.current.webkitRequestFullscreen) {
      videoRef.current.webkitRequestFullscreen();
    }
  };

  const handleSeek = (e) => {
    if (!videoRef.current) return;
    const seekTime = (e.target.value / 100) * videoRef.current.duration;
    videoRef.current.currentTime = seekTime;
    setProgress(e.target.value);
  };

  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying) setShowControls(false);
    }, 3000);
  };

  const isExternal = url?.includes('youtube.com') || url?.includes('youtu.be') || url?.includes('vimeo.com');

  const getYouTubeId = (url) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url?.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  const videoSrc = isExternal && url?.includes('youtube.com') 
    ? `https://www.youtube.com/embed/${getYouTubeId(url)}?autoplay=1`
    : url;

  return (
    <div className="fixed inset-0 z-[200] bg-black flex flex-col items-center justify-center overflow-hidden" onMouseMove={handleMouseMove}>
      {/* Header */}
      <div className={`absolute top-0 left-0 right-0 p-6 flex justify-between items-center z-50 transition-opacity duration-500 bg-gradient-to-b from-black/80 to-transparent ${showControls ? 'opacity-100' : 'opacity-0'}`}>
        <div>
          <h2 className="text-white font-black text-lg tracking-tight">{title}</h2>
          <p className="text-white/60 text-[10px] font-bold uppercase tracking-widest mt-1">Healing Session</p>
        </div>
        <button onClick={onClose} className="p-3 bg-white/10 hover:bg-white/20 rounded-full backdrop-blur-md transition-colors">
          <X className="w-6 h-6 text-white" />
        </button>
      </div>

      {/* Video Element */}
      {isExternal ? (
        <iframe
          src={videoSrc}
          className="w-full h-full border-none shadow-2xl"
          allow="autoplay; fullscreen; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <video
          ref={videoRef}
          src={url}
          className="w-full h-full object-contain"
          onClick={togglePlay}
          playsInline
          autoPlay
          preload="auto"
          crossOrigin="anonymous"
        />
      )}

      {/* Loading/Error Overlays (Only for native video) */}
      {!isExternal && isLoading && !hasError && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-[2px] z-20">
           <div className="flex flex-col items-center gap-4">
              <RefreshCw className="w-12 h-12 text-teal-400 animate-spin" />
              <span className="text-white font-black text-[10px] uppercase tracking-widest">Optimizing Stream...</span>
           </div>
        </div>
      )}

      {!isExternal && hasError && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-md z-30">
           <div className="flex flex-col items-center gap-6 p-8 text-center max-w-sm">
              <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center">
                 <AlertCircle className="w-10 h-10 text-red-500" />
              </div>
              <div>
                <h3 className="text-white font-black text-lg uppercase tracking-tight">Playback Failed</h3>
                <p className="text-white/60 text-xs mt-2 font-medium leading-relaxed">The video stream was interrupted. This usually happens due to a network timeout or file access issue.</p>
              </div>
              <button 
                onClick={handleRetry}
                className="px-10 py-4 bg-teal-500 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-teal-500/20 active:scale-95 transition-all"
              >
                Retry Playback
              </button>
           </div>
        </div>
      )}

      {/* Center Play Button (Only for native video) */}
      {!isExternal && !isPlaying && !isLoading && !hasError && (
        <button onClick={togglePlay} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 bg-white/20 backdrop-blur-xl rounded-full flex items-center justify-center border border-white/50 group transition-transform hover:scale-110 active:scale-95 shadow-2xl z-10">
           <Play className="w-10 h-10 text-white fill-white ml-1" />
        </button>
      )}

      {/* Controls Overlay (Only for native video) */}
      {!isExternal && (
        <div className={`absolute bottom-0 left-0 right-0 p-8 transition-opacity duration-500 bg-gradient-to-t from-black/80 to-transparent z-40 ${showControls ? 'opacity-100' : 'opacity-0'}`}>
          {/* Progress Bar */}
          <div className="group/progress relative h-1.5 w-full bg-white/20 rounded-full mb-6 cursor-pointer">
            <div 
              className="absolute top-0 left-0 h-full bg-teal-500 rounded-full transition-all duration-100" 
              style={{ width: `${progress}%` }}
            />
            <input 
              type="range" 
              min="0" max="100" 
              value={progress} 
              onChange={handleSeek}
              className="absolute top-0 left-0 w-full h-full opacity-0 cursor-pointer"
            />
            <div className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-lg opacity-0 group-hover/progress:opacity-100 transition-opacity" style={{ left: `calc(${progress}% - 6px)` }} />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <button onClick={togglePlay} className="text-white hover:text-teal-400 transition-colors">
                {isPlaying ? <Pause className="w-6 h-6 fill-white" /> : <Play className="w-6 h-6 fill-white" />}
              </button>
              <div className="flex items-center gap-3 group">
                <button onClick={toggleMute} className="text-white hover:text-teal-400 transition-colors">
                  {isMuted ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
                </button>
              </div>
            </div>

            <button onClick={handleFullscreen} className="text-white hover:text-teal-400 transition-colors">
              <Maximize className="w-6 h-6" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
