import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, Video, ClipboardList, UserCircle, Bell, Settings, LogOut } from 'lucide-react';

export const DesktopSidebar = ({ tabs, user, onLogout }) => {
  return (
    <div className="hidden md:flex flex-col w-64 bg-white border-r border-gray-200 h-screen sticky top-0">
      <div className="p-6">
        <h1 className="text-2xl font-black text-teal-600 tracking-tight">PsychCure</h1>
      </div>
      
      <nav className="flex-1 px-4 space-y-2 py-4">
        {tabs.map((tab, idx) => (
          <NavLink
            key={idx}
            to={tab.path}
            className={({ isActive }) => `
              flex items-center px-4 py-3 rounded-xl transition-all duration-200
              ${isActive 
                ? 'bg-teal-50 text-teal-600 font-bold' 
                : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}
            `}
          >
            <tab.icon className="w-5 h-5 mr-3" />
            {tab.name}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-gray-100">
        <div className="flex items-center p-2 mb-4">
          <div className="w-10 h-10 rounded-full bg-teal-100 flex items-center justify-center text-teal-600 font-bold mr-3">
            {user?.name?.[0] || 'U'}
          </div>
          <div className="overflow-hidden">
            <p className="text-sm font-bold truncate">{user?.name}</p>
            <p className="text-xs text-gray-500 truncate">{user?.userType}</p>
          </div>
        </div>
        <button 
          onClick={onLogout}
          className="flex items-center w-full px-4 py-3 text-gray-500 hover:bg-red-50 hover:text-red-600 rounded-xl transition-all"
        >
          <LogOut className="w-5 h-5 mr-3" />
          Sign Out
        </button>
      </div>
    </div>
  );
};

export const MobileTabNavigation = ({ tabs }) => {
  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 px-4 pb-8 pt-2 pointer-events-none">
      <div className="max-w-md mx-auto bg-white/90 backdrop-blur-2xl rounded-[2.5rem] shadow-[0_-5px_25px_rgba(0,0,0,0.05),0_10px_20px_rgba(0,0,0,0.1)] border border-white/50 flex justify-around items-center h-20 px-2 pointer-events-auto">
        {tabs.map((tab, idx) => (
          <NavLink 
            key={idx} 
            to={tab.path}
            className={({ isActive }) => `
              flex flex-col items-center justify-center flex-1 h-14 rounded-2xl transition-all duration-500 relative
              ${isActive ? 'scale-110' : 'opacity-40 hover:opacity-100'}
            `}
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <div className={`absolute inset-0 ${tab.bg} rounded-2xl -z-10 scale-90 blur-[1px]`} />
                )}
                <tab.icon className={`w-6 h-6 transition-colors duration-500 ${isActive ? tab.color : 'text-gray-400'}`} strokeWidth={isActive ? 2.5 : 2} />
                <span className={`text-[10px] font-black mt-1 transition-colors duration-500 ${isActive ? tab.color : 'text-gray-400'}`}>
                  {tab.name}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </div>
  );
};
