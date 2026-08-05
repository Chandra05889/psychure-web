import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Brain, Heart, Leaf, Sparkles, UserCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { DesktopSidebar, MobileTabNavigation } from '../components/Navigation';
import MindScreen from './patient/MindScreen';
import SupportScreen from './patient/SupportScreen';
import CalmScreen from './patient/CalmScreen';
import JourneyScreen from './patient/JourneyScreen';
import ProfileScreen from './patient/ProfileScreen';
import AdviceScreen from './patient/AdviceScreen';
import QuestionsScreen from './patient/QuestionsScreen';
import AssignedTestsScreen from './patient/AssignedTestsScreen';

export default function PatientDashboard() {
  const { user, logout } = useAuth();
  const tabs = [
    { name: "Mind", icon: Brain, path: "mind", color: 'text-teal-600', bg: 'bg-teal-50' },
    { name: "Support", icon: Heart, path: "support", color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { name: "Calm", icon: Leaf, path: "calm", color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { name: "Journey", icon: Sparkles, path: "journey", color: 'text-[#00CED1]', bg: 'bg-teal-50' },
    { name: "Me", icon: UserCircle, path: "profile", color: 'text-indigo-600', bg: 'bg-indigo-50' },
  ];

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900 overflow-hidden">
      {/* Desktop Sidebar */}
      <DesktopSidebar tabs={tabs} user={user} onLogout={logout} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Navbar for Mobile/Desktop */}
        <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-6 md:hidden">
          <h1 className="text-xl font-bold text-teal-600">PsychCure</h1>
          <div className="w-8 h-8 rounded-full bg-teal-100 flex items-center justify-center text-teal-600 text-xs font-bold">
            {user?.name?.[0]}
          </div>
        </header>

        <main className="flex-1 overflow-y-auto pb-24 md:pb-0 p-4 md:p-8">
          <div className="max-w-5xl mx-auto">
            <Routes>
              <Route index element={<Navigate to="mind" replace />} />
              <Route path="mind" element={<MindScreen />} />
              <Route path="support" element={<SupportScreen />} />
              <Route path="calm" element={<CalmScreen />} />
              <Route path="journey" element={<JourneyScreen />} />
              <Route path="profile" element={<ProfileScreen />} />
              <Route path="advice" element={<AdviceScreen />} />
              <Route path="tests" element={<AssignedTestsScreen />} />
              <Route path="check-in" element={<QuestionsScreen />} />
            </Routes>
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <MobileTabNavigation tabs={tabs} />
    </div>
  );
}
