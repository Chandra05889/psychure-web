import React, { useState, useEffect } from 'react';
import { motion, useAnimation } from 'framer-motion';
import { RefreshCw, Leaf, Sun, Sparkles } from 'lucide-react';
import { getTreeLevel } from '../../services/api';

export default function JourneyScreen() {
  const [treeLevel, setTreeLevel] = useState(0);
  const [completedDays, setCompletedDays] = useState(0);
  const [totalDays, setTotalDays] = useState(0);
  const [percentage, setPercentage] = useState(0);
  const [stageName, setStageName] = useState('Small Seed');
  const [statusMsg, setStatusMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const sunControls = useAnimation();
  const leafControls = useAnimation();

  const fetchLevel = async () => {
    setIsLoading(true);
    const res = await getTreeLevel();
    if (res.status === 'success') {
      const data = res.data || {};
      setTreeLevel(data.tree_level ?? 0);
      setCompletedDays(data.completed_days ?? data.total_taken ?? 0);
      setTotalDays(data.total_days ?? data.total_medications ?? 0);
      setPercentage(data.percentage ?? 0);
      setStageName(data.stage_name || getHealingText(data.tree_level ?? 0));
      setStatusMsg(data.message || '');
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchLevel();
    
    sunControls.start({
      rotate: [0, 5, 0],
      transition: { duration: 3, repeat: Infinity, ease: "easeInOut" }
    });
    
    leafControls.start({
      scale: [1, 1.05, 1],
      rotate: [0, 5, 0],
      transition: { duration: 2, repeat: Infinity, ease: "easeInOut" }
    });
  }, []);

  const getHealingText = (level) => {
    if (level === 0) return "Small Seed 🌱";
    if (level === 1) return "Small Plant 🌱";
    if (level === 2) return "Medium Plant 🌿";
    if (level === 3) return "Large Plant 🌳";
    return "Fully Grown Healing Tree 🌲";
  };

  return (
    <div className="min-h-full flex flex-col items-center justify-between bg-white px-6 py-12">
      {/* Centered Title */}
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-extrabold text-teal-600 tracking-tight" style={{ fontFamily: 'system-ui, sans-serif' }}>
          Healing Tree
        </h1>
        <p className="text-sm text-gray-500 font-medium max-w-[280px] leading-relaxed">
          Your emotional healing journey progress from medication schedule
        </p>
      </div>

      {/* Center Illustration */}
      <div className="relative flex items-center justify-center w-80 h-80 my-10">
        {/* Glow Background */}
        <div className="absolute inset-0 bg-teal-500/10 rounded-full blur-3xl scale-125" />
        
        {/* Sun Icon */}
        <motion.div 
          animate={sunControls}
          className="absolute -top-16 text-orange-400 opacity-60"
        >
          <Sun size={150} fill="currentColor" />
        </motion.div>

        {/* Leaf Icon - Scales with Level */}
        <motion.div
          animate={leafControls}
          className="text-teal-600 drop-shadow-xl"
          style={{ 
            width: 80 + (treeLevel * 35),
            height: 80 + (treeLevel * 35)
          }}
        >
          <Leaf size="100%" fill="currentColor" />
        </motion.div>
      </div>

      {/* Stats and Progress */}
      <div className="w-full max-w-sm space-y-6 text-center">
        <div className="space-y-1">
          <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">
            Healing Stage:
          </p>
          <p className="text-3xl font-black text-teal-600">
            Stage {treeLevel}/4 ({percentage}%)
          </p>
          <p className="text-xs font-bold text-teal-500/80 mt-1">
             {stageName}
          </p>
        </div>

        {/* Progress Bar */}
        <div className="px-10">
          <div className="h-3 bg-gray-100 rounded-full overflow-hidden border border-gray-50">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${percentage}%` }}
              className="h-full bg-teal-500 rounded-full"
              transition={{ duration: 1, ease: "easeOut" }}
            />
          </div>
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-4">
             {statusMsg || `${completedDays}/${totalDays} Days Completed`}
          </p>
        </div>
      </div>

      {/* Action Button - Match SwiftUI Bottom Button */}
      <button
        onClick={fetchLevel}
        disabled={isLoading}
        className="w-full max-w-sm bg-teal-600 text-white font-bold py-5 rounded-3xl shadow-xl shadow-teal-100 active:scale-[0.98] transition-all flex items-center justify-center gap-3 disabled:opacity-50 mt-10"
      >
        {isLoading ? (
          <RefreshCw className="w-5 h-5 animate-spin" />
        ) : (
          <>
            <RefreshCw className="w-5 h-5" />
            <span>Refresh My Journey</span>
          </>
        )}
      </button>

      {/* Decorative sparkles */}
      <div className="absolute top-1/4 right-10 text-yellow-500/40 opacity-40">
        <Sparkles size={32} />
      </div>
      <div className="absolute bottom-1/3 left-10 text-teal-400/30 opacity-30">
        <Sparkles size={24} />
      </div>
    </div>
  );
}
