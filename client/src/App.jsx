import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import AppLayout from './components/AppLayout.jsx';

import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import VictimDashboard from './pages/VictimDashboard.jsx';
import ReportDisaster from './pages/ReportDisaster.jsx';
import VolunteerDashboard from './pages/VolunteerDashboard.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import Analytics from './pages/Analytics.jsx';
import ManageUsers from './pages/ManageUsers.jsx';
import LiveMap from './pages/LiveMap.jsx';
import DisasterDetails from './pages/DisasterDetails.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Authenticated app shell */}
      <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
        {/* Victim */}
        <Route path="/victim" element={<ProtectedRoute roles={['victim']}><VictimDashboard /></ProtectedRoute>} />
        <Route path="/report" element={<ProtectedRoute roles={['victim']}><ReportDisaster /></ProtectedRoute>} />

        {/* Volunteer */}
        <Route path="/volunteer" element={<ProtectedRoute roles={['volunteer']}><VolunteerDashboard /></ProtectedRoute>} />

        {/* Admin */}
        <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/analytics" element={<ProtectedRoute roles={['admin']}><Analytics /></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><ManageUsers /></ProtectedRoute>} />
        <Route path="/admin/map" element={<ProtectedRoute roles={['admin']}><LiveMap /></ProtectedRoute>} />

        {/* Shared */}
        <Route path="/disaster/:id" element={<DisasterDetails />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
