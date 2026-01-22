import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Home from './pages/Home';
import Events from './pages/Events';
import UtsavCommittee from './pages/UtsavCommittee';
import MainCommittee from './pages/MainCommittee';
import Gallery from './pages/Gallery';
import AlbumView from './pages/AlbumView';
import Poojas from './pages/Poojas';
import ProtectedRoute from './components/layout/ProtectedRoute';

import { Toaster } from 'react-hot-toast';

function App() {
  return (
    <Router>
      <AuthProvider>
        <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/events" element={<Events />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/gallery/:albumId" element={<AlbumView />} />
          <Route path="/poojas" element={<Poojas />} />
          <Route path="/utsav-committee" element={<UtsavCommittee />} />
          <Route path="/main-committee" element={<MainCommittee />} />
          <Route path="/login" element={<Login />} />
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
