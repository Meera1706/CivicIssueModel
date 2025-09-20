import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LocalStorageProvider } from './contexts/LocalStorageContext';
import Login from './components/auth/Login';
import CitizenDashboard from './components/citizen/CitizenDashboard';
import WorkerDashboard from './components/worker/WorkerDashboard';
import AdminDashboard from './components/admin/AdminDashboard';
import { Toaster } from './components/ui/toaster';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, isAuthenticated } = useAuth();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }
  
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/login" />;
  }
  
  return children;
};

const AppContent = () => {
  const { user, isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      <Routes>
        <Route 
          path="/login" 
          element={
            isAuthenticated ? 
              <Navigate to={`/${user.role}`} /> : 
              <Login />
          } 
        />
        
        <Route 
          path="/citizen/*" 
          element={
            <ProtectedRoute allowedRoles={['citizen']}>
              <CitizenDashboard />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/worker/*" 
          element={
            <ProtectedRoute allowedRoles={['worker']}>
              <WorkerDashboard />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/admin/*" 
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          } 
        />
        
        <Route 
          path="/" 
          element={
            isAuthenticated ? 
              <Navigate to={`/${user.role}`} /> : 
              <Navigate to="/login" />
          } 
        />
      </Routes>
      <Toaster />
    </div>
  );
};

function App() {
  return (
    <LocalStorageProvider>
      <AuthProvider>
        <BrowserRouter>
          <AppContent />
        </BrowserRouter>
      </AuthProvider>
    </LocalStorageProvider>
  );
}

export default App;