import React from 'react';
import { NavLink } from 'react-router-dom';
import { Users, Calendar, Video, ClipboardList, UserCircle, Plus } from 'lucide-react';

export default function BottomTabNav() {
  const tabs = [
    { name: "Patients", path: "/doctor/patients", icon: Users },
    { name: "Updates", path: "/doctor/updates", icon: Calendar },
    { name: "Upload", path: "/doctor/upload", icon: Video, isSpecial: true },
    { name: "Tests", path: "/doctor/tests", icon: ClipboardList },
    { name: "Profile", path: "/doctor/profile", icon: UserCircle },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 px-4 pb-6 pt-2 pointer-events-none">
      <div className="max-w-md mx-auto bg-white/90 backdrop-blur-xl rounded-[2.5rem] shadow-[0_-5px_25px_rgba(0,0,0,0.05),0_10px_20px_rgba(0,0,0,0.1)] border border-white/50 flex justify-around items-center h-20 px-2 pointer-events-auto">
        {tabs.map((tab) => (
          <NavLink
            key={tab.path}
            to={tab.path}
            className={({ isActive }) => `
              flex flex-col items-center justify-center flex-1 h-14 rounded-2xl transition-all duration-300 relative
              ${isActive ? 'scale-110' : 'opacity-40 grayscale-[0.5]'}
            `}
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <div className="absolute inset-0 bg-[#EBF5FF] rounded-2xl -z-10 scale-90" />
                )}
                <div className="relative">
                  <tab.icon className={`w-6 h-6 ${isActive ? 'text-[#007AFF]' : 'text-gray-500'}`} />
                  {tab.isSpecial && (
                    <div className={`absolute -top-1 -right-1 w-3 h-3 rounded-full flex items-center justify-center border border-white ${isActive ? 'bg-[#007AFF]' : 'bg-gray-400'}`}>
                      <Plus className="w-2 h-2 text-white" strokeWidth={4} />
                    </div>
                  )}
                </div>
                <span className={`text-[10px] font-bold mt-1 ${isActive ? 'text-[#007AFF]' : 'text-gray-500'}`}>
                  {tab.name}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </div>
  );
}
