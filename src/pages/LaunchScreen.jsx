import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

export default function LaunchScreen() {
  const navigate = useNavigate();

  return (
    <div className="relative min-h-screen w-full bg-white overflow-hidden flex flex-col font-sans">
      {/* Background Image (Matching iOS 'launch_background') */}
      <div className="absolute inset-0 z-0">
        <img 
          src="/launch_background.png" 
          alt="doctors"
          className="w-full h-full object-cover object-[center_top]"
        />
      </div>

      <div className="relative z-20 flex-1 flex flex-col px-10 pt-20">
        {/* Main Text - Exactly like SwiftUI SplashView */}
        <div className="space-y-1 text-left">
          <h1 className="text-[48px] font-[900] text-gray-900 leading-[1.1] tracking-tight">
            Open the
          </h1>
          <h1 className="text-[48px] font-[900] text-gray-900 leading-[1.1] tracking-tight">
            world of magic !
          </h1>
        </div>

        <div className="flex-1" />

        {/* Action Button - Match Gradient & Corner Radius exactly */}
        <div className="px-2 mb-16">
          <motion.button
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.8, ease: "easeOut" }}
            onClick={() => navigate('/login')}
            className="w-full bg-gradient-to-r from-[#d946ef] via-[#a855f7] to-[#3b82f6] text-white font-bold py-5 rounded-[2.5rem] shadow-[0_20px_50px_rgba(59,130,246,0.3)] active:scale-[0.97] transition-all text-xl tracking-tight"
          >
            Get Started
          </motion.button>
        </div>
      </div>

      {/* Subtle top white gradient to ensure text readability if needed */}
      <div className="absolute top-0 left-0 right-0 h-40 bg-gradient-to-b from-white via-white/80 to-transparent z-10" />
    </div>
  );
}
