import React from 'react';
import { motion } from 'framer-motion';

export default function ProgressSection({ stage = 7, total = 7, steps = 1 }) {
  const percentage = (stage / total) * 100;

  return (
    <div className="w-full max-w-sm mx-auto flex flex-col items-center mt-8">
      {/* Healing Stage Title */}
      <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-baseline gap-2">
        Healing Stage: <span className="text-[#00CED1] text-2xl font-black">{stage}/{total}</span>
      </h2>

      {/* Modern Progress Bar */}
      <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden shadow-inner">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          className="h-full bg-gradient-to-r from-[#00CED1] to-[#20B2AA] rounded-full"
        />
      </div>

      {/* Completed Steps Info */}
      <p className="mt-4 text-xs font-bold text-gray-400 uppercase tracking-widest">
        {steps} positive steps completed
      </p>
    </div>
  );
}
