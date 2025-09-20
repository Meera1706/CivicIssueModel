import React, { createContext, useContext, useState, useEffect } from 'react';
import { useLocalStorage } from './LocalStorageContext';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const { citizens, workers, admins } = useLocalStorage();

  useEffect(() => {
    // Check if user is already logged in
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      const userData = JSON.parse(savedUser);
      setUser(userData);
      setIsAuthenticated(true);
    }
  }, []);

  const login = (email, password, role) => {
    let userFound = null;
    let userData = null;

    switch (role) {
      case 'citizen':
        userFound = citizens.find(c => c.email === email && c.password === password);
        if (userFound) {
          userData = { 
            id: userFound.citizen_id, 
            name: userFound.name, 
            email: userFound.email, 
            role: 'citizen' 
          };
        }
        break;
      case 'worker':
        userFound = workers.find(w => w.email === email && w.password === password);
        if (userFound) {
          userData = { 
            id: userFound.worker_id, 
            name: userFound.name, 
            email: userFound.email, 
            department_id: userFound.department_id,
            role: 'worker' 
          };
        }
        break;
      case 'admin':
        userFound = admins.find(a => a.email === email && a.password === password);
        if (userFound) {
          userData = { 
            id: userFound.admin_id, 
            name: userFound.name, 
            email: userFound.email, 
            role: 'admin' 
          };
        }
        break;
      default:
        return false;
    }

    if (userData) {
      setUser(userData);
      setIsAuthenticated(true);
      localStorage.setItem('currentUser', JSON.stringify(userData));
      return true;
    }

    return false;
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('currentUser');
  };

  const register = (userData, role) => {
    const id = `${role}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const timestamp = new Date().toISOString();

    let newUser = {
      ...userData,
      created_at: timestamp
    };

    switch (role) {
      case 'citizen':
        newUser.citizen_id = id;
        const existingCitizens = JSON.parse(localStorage.getItem('citizens') || '[]');
        existingCitizens.push(newUser);
        localStorage.setItem('citizens', JSON.stringify(existingCitizens));
        break;
      case 'worker':
        newUser.worker_id = id;
        const existingWorkers = JSON.parse(localStorage.getItem('workers') || '[]');
        existingWorkers.push(newUser);
        localStorage.setItem('workers', JSON.stringify(existingWorkers));
        break;
      case 'admin':
        newUser.admin_id = id;
        const existingAdmins = JSON.parse(localStorage.getItem('admins') || '[]');
        existingAdmins.push(newUser);
        localStorage.setItem('admins', JSON.stringify(existingAdmins));
        break;
      default:
        return false;
    }

    return true;
  };

  const value = {
    isAuthenticated,
    user,
    login,
    logout,
    register
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};