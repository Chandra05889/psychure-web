import React, { useState } from 'react';
import { 
  User, Pencil, ChevronRight, LogOut, PhoneCall, 
  Bell, Shield, Mail, Phone, Calendar, Heart, 
  Lightbulb, Activity, Map as MapIcon, ShieldCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getImageUrl } from '../../services/api';

const ProfileSection = ({ title, children }) => (
  <div className="mb-8">
    {title && (
      <h3 className="px-6 mb-2 text-[10px] font-black text-gray-400 uppercase tracking-widest">
        {title}
      </h3>
    )}
    <div className="bg-white mx-4 rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
      {children}
    </div>
  </div>
);

const ProfileItem = ({ icon: Icon, title, value, onClick, colorClass = "text-teal-600", secondary }) => (
  <button 
    onClick={onClick}
    disabled={!onClick}
    className="w-full flex items-center px-5 py-4 border-b border-gray-50 last:border-0 active:bg-gray-50 transition-colors text-left"
  >
    <div className={`w-8 h-8 ${colorClass} bg-opacity-10 rounded-lg flex items-center justify-center mr-4`}>
      <Icon className={`w-4 h-4 ${colorClass}`} />
    </div>
    <div className="flex-1">
      <div className="text-[13px] font-bold text-gray-900">{title}</div>
      {secondary && <div className="text-[10px] text-gray-400 font-medium">{secondary}</div>}
    </div>
    {value ? (
      <span className="text-xs font-bold text-gray-500">{value}</span>
    ) : (
      onClick && <ChevronRight className="w-4 h-4 text-gray-300" />
    )}
  </button>
);

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showEmergencyConfirm, setShowEmergencyConfirm] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  const handleCallEmergency = () => {
    if (user?.emergencyContactPhone) {
      window.location.href = `tel:${user.emergencyContactPhone}`;
    }
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const comingSoon = () => showToast("This feature is coming soon to the web app!");

  return (
    <div className="min-h-full bg-gray-50 pb-32">
      {/* Header with Title */}
      <div className="px-6 pt-14 pb-8">
        <h1 className="text-3xl font-black text-gray-900 tracking-tight">Wellness Profile</h1>
      </div>

      {/* User Basic Info Header */}
      <div className="bg-white mx-4 rounded-[2.5rem] p-6 shadow-sm border border-gray-100 flex items-center mb-8">
        <div className="w-20 h-20 bg-teal-50 rounded-full flex items-center justify-center mr-5 border-2 border-teal-100 overflow-hidden">
          {user?.profileImage ? (
            <img src={getImageUrl(user.profileImage)} className="w-full h-full object-cover" alt="profile" />
          ) : (
            <User className="w-10 h-10 text-teal-600" />
          )}
        </div>
        <div className="flex-1">
          <h2 className="text-xl font-black text-gray-900 leading-tight">
            {user?.name || "Patient Account"}
          </h2>
          <p className="text-xs text-gray-400 font-medium mt-1">
            {user?.email || "No email available"}
          </p>
        </div>
      </div>

      {/* Emotional Toolkit Section */}
      <ProfileSection title="Emotional Toolkit">
        <ProfileItem icon={Pencil} title="My Journal Notes" onClick={comingSoon} />
        <ProfileItem icon={Activity} title="Mood History" onClick={comingSoon} />
        <ProfileItem icon={Lightbulb} title="Healing Guidance" colorClass="text-yellow-500" onClick={comingSoon} />
      </ProfileSection>

      {/* Emergency Support Section */}
      <ProfileSection title="Emergency Support">
        {user?.emergencyContactName ? (
           <>
            <ProfileItem 
              icon={PhoneCall} 
              title="Call Support Contact" 
              secondary={`${user.emergencyContactName} (${user.emergencyContactRelationship || 'Primary'})`}
              colorClass="text-red-500" 
              onClick={() => setShowEmergencyConfirm(true)} 
            />
            <ProfileItem 
              icon={Pencil} 
              title="Edit Support Contact" 
              colorClass="text-gray-400" 
              onClick={comingSoon} 
            />
           </>
        ) : (
          <ProfileItem 
            icon={User} 
            title="Add Support Contact" 
            colorClass="text-blue-500" 
            onClick={comingSoon} 
          />
        )}
      </ProfileSection>

      {/* Account Details Section */}
      <ProfileSection title="Account Details">
        <ProfileItem icon={Calendar} title="Age" value={user?.age || "N/A"} />
        <ProfileItem icon={User} title="Gender" value={user?.gender || "N/A"} />
        <ProfileItem icon={Phone} title="Contact" value={user?.contactNumber || "N/A"} />
      </ProfileSection>

      {/* App Preferences Section */}
      <ProfileSection title="App Preference">
        <ProfileItem icon={Bell} title="Reminders" colorClass="text-indigo-500" onClick={comingSoon} />
        <ProfileItem icon={ShieldCheck} title="Privacy Policy" colorClass="text-blue-600" onClick={comingSoon} />
      </ProfileSection>

      {/* Danger Zone / Update Section */}
      <ProfileSection>
        <ProfileItem icon={Pencil} title="Update Profile" colorClass="text-teal-600" onClick={comingSoon} />
        <ProfileItem icon={LogOut} title="Sign Out" colorClass="text-red-500" onClick={() => setShowLogoutConfirm(true)} />
      </ProfileSection>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[110] transition-opacity duration-300">
          <div className="bg-gray-900 text-white px-6 py-3 rounded-full text-sm font-bold shadow-xl flex items-center">
            {toastMessage}
          </div>
        </div>
      )}

      {/* Modals/Alerts (Matching SwiftUI style) */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm">
          <div className="bg-white w-full max-w-xs rounded-[2rem] p-8 text-center shadow-2xl animate-in zoom-in duration-300">
            <h3 className="text-xl font-black text-gray-900 mb-2">Sign Out</h3>
            <p className="text-sm text-gray-500 mb-8 leading-relaxed">
              Are you sure you want to sign out? Your progress is saved.
            </p>
            <div className="space-y-3">
              <button 
                onClick={logout}
                className="w-full bg-red-500 text-white font-bold py-4 rounded-2xl active:scale-95 transition-all"
              >
                Sign Out
              </button>
              <button 
                onClick={() => setShowLogoutConfirm(false)}
                className="w-full bg-gray-50 text-gray-500 font-bold py-4 rounded-2xl active:scale-95 transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {showEmergencyConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm">
          <div className="bg-white w-full max-w-xs rounded-[2rem] p-8 text-center shadow-2xl animate-in zoom-in duration-300">
            <h3 className="text-xl font-black text-gray-900 mb-2">Emergency Support</h3>
            <p className="text-sm text-gray-500 mb-8 leading-relaxed">
              Do you want to call your support contact, {user?.emergencyContactName}?
            </p>
            <div className="space-y-3">
              <button 
                onClick={handleCallEmergency}
                className="w-full bg-red-500 text-white font-bold py-4 rounded-2xl active:scale-95 transition-all"
              >
                Call {user?.emergencyContactName}
              </button>
              <button 
                onClick={() => setShowEmergencyConfirm(false)}
                className="w-full bg-gray-50 text-gray-500 font-bold py-4 rounded-2xl active:scale-95 transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
