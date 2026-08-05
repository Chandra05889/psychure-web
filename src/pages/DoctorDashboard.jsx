import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Users, Calendar, Video, ClipboardList, UserCircle, MessageSquare, Pill } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { DesktopSidebar, MobileTabNavigation } from '../components/Navigation';
import TestManagementScreen from './doctor/TestManagementScreen';
import ProfileScreen from './doctor/ProfileScreen';
import CommunicationScreen from './doctor/CommunicationScreen';
import PatientsScreen from './doctor/PatientsScreen';
import UpdatesScreen from './doctor/UpdatesScreen';
import UploadVideosScreen from './doctor/UploadVideosScreen';
import PrescriptionsScreen from './doctor/PrescriptionsScreen';

export default function DoctorDashboard() {
  const { user, logout } = useAuth();
  const tabs = [
    { name: "Patients", icon: Users, path: "patients", color: 'text-blue-600', bg: 'bg-blue-50' },
    { name: "Updates", icon: Calendar, path: "updates", color: 'text-green-600', bg: 'bg-green-50' },
    { name: "Plans", icon: Pill, path: "prescriptions", color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { name: "Upload", icon: Video, path: "upload", color: 'text-purple-600', bg: 'bg-purple-50' },
    { name: "Tests", icon: ClipboardList, path: "tests", color: 'text-orange-600', bg: 'bg-orange-50' },
    { name: "Profile", icon: UserCircle, path: "profile", color: 'text-blue-600', bg: 'bg-blue-50' },
  ];

  return (
    <div className="flex h-screen bg-[#F8F9FB] overflow-hidden">
      {/* Desktop Sidebar */}
      <DesktopSidebar tabs={tabs} user={user} onLogout={logout} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Navbar for Mobile/Desktop */}
        <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-6 md:hidden">
          <h1 className="text-xl font-bold text-blue-600">PsychCure</h1>
          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 text-xs font-bold">
            {user?.name?.[0]}
          </div>
        </header>

        <main className="flex-1 overflow-y-auto pb-24 md:pb-0 p-4 md:p-8 relative">
          {/* Subtle Doctor Team Background */}
          <div className="absolute inset-0 z-0 pointer-events-none opacity-20 hidden md:block">
            <img 
              src="/launch_background.png" 
              alt="doctor team background" 
              className="w-full h-full object-cover object-[center_top]"
            />
            <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px]" />
          </div>

          <div className="max-w-6xl mx-auto relative z-10">
            <Routes>
              <Route index element={<Navigate to="patients" replace />} />
              <Route path="patients" element={<PatientsScreen />} />
              <Route path="updates" element={<UpdatesScreen />} />
              <Route path="prescriptions" element={<PrescriptionsScreen />} />
              <Route path="upload" element={<UploadVideosScreen />} />
              <Route path="tests" element={<TestManagementScreen />} />
              <Route path="communication" element={<CommunicationScreen />} />
              <Route path="profile" element={<ProfileScreen />} />
            </Routes>
          </div>
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <MobileTabNavigation tabs={tabs} />
    </div>
  );
}
