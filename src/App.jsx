
import React, { useEffect, useContext, useState } from 'react';
import { Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom';

import Login from './pages/Login/Login';
import Chat from './pages/Chat/Chat';
import ProfileUpdate from './pages/ProfileUpdate/ProfileUpdate';

import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './config/firebase';

import { AppContext } from './context/AppContext';

// Protect routes from unauthenticated users
const ProtectedRoute = ({ children, loading }) => {

  if (loading) {
    return <p className="loading">Loading...</p>;
  }

  if (!auth.currentUser) {
    return <Navigate to="/" replace />;
  }

  return children;
};

const App = () => {

  const navigate = useNavigate();
  const location = useLocation();

  const { loadUserData } = useContext(AppContext);

  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {

    const unsubscribe = onAuthStateChanged(auth, async (user) => {

      try {

        if (user) {

          // Load logged-in user's data
          await loadUserData(user.uid);

          // Redirect login page to chat
          if (location.pathname === '/') {
            navigate('/chat', { replace: true });
          }

        } else {

          // Redirect unauthenticated users to login
          if (location.pathname !== '/') {
            navigate('/', { replace: true });
          }

        }

      } catch (error) {

        console.error('Authentication error:', error);

      } finally {

        setAuthLoading(false);

      }

    });

    return () => unsubscribe();

  }, [navigate, location.pathname, loadUserData]);

  return (
    <>
      <ToastContainer position="top-right" autoClose={3000} />

      <Routes>

        <Route
          path="/"
          element={
            authLoading ? (
              <p className="loading">Loading...</p>
            ) : auth.currentUser ? (
              <Navigate to="/chat" replace />
            ) : (
              <Login />
            )
          }
        />

        <Route
          path="/chat"
          element={
            <ProtectedRoute loading={authLoading}>
              <Chat />
            </ProtectedRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <ProtectedRoute loading={authLoading}>
              <ProfileUpdate />
            </ProtectedRoute>
          }
        />

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />

      </Routes>
    </>
  );
};

export default App;
