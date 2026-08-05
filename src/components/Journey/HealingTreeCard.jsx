import React from 'react';
import { motion } from 'framer-motion';
import { Leaf, Sun } from 'lucide-react';

export default function HealingTreeCard() {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <div className="relative">
        {/* Animated Sun */}
        <motion.div
          animate={{ 
            scale: [1, 1.05, 1],
            rotate: [0, 5, 0]
          }}
          transition={{ 
            duration: 4, 
            repeat: Infinity, 
            ease: "easeInOut" 
          }}
          className="absolute -top-12 left-1/2 -translate-x-1/2"
        >
          <div className="relative">
            <Sun className="w-16 h-16 text-[#FFB74D] fill-[#FFB74D]/20 animate-pulse" strokeWidth={1.5} />
            {/* Sun Rays */}
            <div className="absolute inset-0 flex items-center justify-center">
               <div className="w-24 h-24 border-2 border-dashed border-[#FFB74D]/30 rounded-full animate-[spin_10s_linear_infinite]" />
            </div>
          </div>
        </motion.div>

        {/* Animated Leaf */}
        <motion.div
          animate={{ 
            y: [0, -10, 0],
            rotate: [0, 2, 0]
          }}
          transition={{ 
            duration: 5, 
            repeat: Infinity, 
            ease: "easeInOut" 
          }}
          className="relative z-10"
        >
          <div className="bg-white/40 backdrop-blur-sm p-8 rounded-[3rem] shadow-2xl shadow-teal-100 border border-white/60">
            <div className="w-48 h-48 bg-[#00CED1] rounded-[2.5rem] flex items-center justify-center relative overflow-hidden group">
               <Leaf className="w-32 h-32 text-white fill-white/10" strokeWidth={1} />
               
               {/* Shine Effect */}
               <motion.div 
                 animate={{ x: [-100, 300] }}
                 transition={{ duration: 3, repeat: Infinity, ease: "linear", repeatDelay: 2 }}
                 className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent -skew-x-12"
               />
               
               {/* Decorative dots in leaf as "growth" */}
               <div className="absolute top-4 right-4 w-2 h-2 bg-white/40 rounded-full blur-[1px]" />
               <div className="absolute bottom-6 left-8 w-1.5 h-1.5 bg-white/30 rounded-full blur-[1px]" />
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
