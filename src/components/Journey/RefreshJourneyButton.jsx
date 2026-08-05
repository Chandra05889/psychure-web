import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw } from 'lucide-react';

export default function RefreshJourneyButton({ onRefresh }) {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleClick = async () => {
    setIsRefreshing(true);
    if (onRefresh) await onRefresh();
    setTimeout(() => setIsRefreshing(false), 2000);
  };

  return (
    <div className="w-full max-w-sm mx-auto mt-16 px-4 pb-12">
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={handleClick}
        disabled={isRefreshing}
        className="w-full bg-[#00CED1] text-white py-5 rounded-[2rem] font-bold text-lg shadow-xl shadow-teal-100 flex items-center justify-center gap-3 active:shadow-inner transition-all relative overflow-hidden group"
      >
        <div className={`transition-transform duration-1000 ${isRefreshing ? 'animate-spin' : 'group-hover:rotate-180'}`}>
          <RefreshCw className="w-6 h-6" />
        </div>
        <span>{isRefreshing ? 'Refreshing...' : 'Refresh My Journey'}</span>
        
        {/* Subtle Shine */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-[200%] group-hover:translate-x-[200%] transition-transform duration-1000" />
      </motion.button>
    </div>
  );
}
