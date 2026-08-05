import React, { createContext, useContext, useState, useEffect } from 'react';
import { login, getCurrentUser } from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Match SwiftUI SessionManager keys
  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('psychatric_token');
      const isLoggedIn = localStorage.getItem('psychatric_isLoggedIn') === 'true';

      if (storedToken && isLoggedIn) {
        // Load persisted user first for immediate UI responsiveness
        const persistedUser = localStorage.getItem('psychatric_currentUser');
        if (persistedUser) {
          try {
            setUser(JSON.parse(persistedUser));
          } catch (e) {
            console.error("Failed to parse persisted user", e);
          }
        }

        // Validate session with server
        const res = await getCurrentUser();
        if (res.status === 'success') {
          const u = res.data;
          const userObj = normalizeUser(u);
          setUser(userObj);
          localStorage.setItem('psychatric_currentUser', JSON.stringify(userObj));
        } else {
          // If token invalid, clear session
          handleLogout();
        }
      }
      setIsLoading(false);
    };
    initAuth();
  }, []);

  const normalizeUser = (u) => {
    const roleValue = u.user_type || u.role || u.userType || 'patient';
    return {
      id: u.id,
      name: u.name,
      email: u.email,
      userType: roleValue.toLowerCase(),
      age: u.age,
      gender: u.gender,
      location: u.location,
      contactNumber: u.contactNumber || u.contact_number,
      profileImage: u.profileImage || u.profile_image,
      specialization: u.specialization,
      // Persistence for emergency contact (matching SessionManager)
      emergencyContactName: localStorage.getItem('psychatric_emergencyContactName'),
      emergencyContactRelationship: localStorage.getItem('psychatric_emergencyContactRelationship'),
      emergencyContactPhone: localStorage.getItem('psychatric_emergencyContactPhone'),
    };
  };

  const handleLogin = async (email, password) => {
    const res = await login(email, password);
    if (res.status === 'success') {
      // Backend response mapping based on LoginResponse in SwiftUI
      // res.data: { access_token, user: { id, name, email, role, ... } }
      const { access_token, user: userData } = res.data;
      
      const normalizedUser = normalizeUser(userData);
      
      // Persist exactly like SessionManager.swift
      localStorage.setItem('psychatric_token', access_token);
      localStorage.setItem('psychatric_isLoggedIn', 'true');
      localStorage.setItem('psychatric_userType', normalizedUser.userType);
      localStorage.setItem('psychatric_currentUser', JSON.stringify(normalizedUser));
      localStorage.setItem('psychatric_skipLaunch', 'true');

      setUser(normalizedUser);
      return { success: true, user: normalizedUser };
    } else {
      return { success: false, message: res.message };
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('psychatric_token');
    localStorage.removeItem('psychatric_isLoggedIn');
    localStorage.removeItem('psychatric_userType');
    localStorage.removeItem('psychatric_currentUser');
    localStorage.removeItem('psychatric_skipLaunch');
    // Keep emergency contacts as they are device-persisted in iOS (UserDefaults) even after logout usually
  };

  const handleUpdateUser = (updates) => {
    const updated = { ...user, ...updates };
    // If updating emergency info, persist those keys specifically
    if (updates.emergencyContactName) localStorage.setItem('psychatric_emergencyContactName', updates.emergencyContactName);
    if (updates.emergencyContactRelationship) localStorage.setItem('psychatric_emergencyContactRelationship', updates.emergencyContactRelationship);
    if (updates.emergencyContactPhone) localStorage.setItem('psychatric_emergencyContactPhone', updates.emergencyContactPhone);

    setUser(updated);
    localStorage.setItem('psychatric_currentUser', JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      isLoading, 
      isLoggedIn: !!user,
      login: handleLogin, 
      logout: handleLogout, 
      updateUser: handleUpdateUser 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
