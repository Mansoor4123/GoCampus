import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './components/DashboardLayout';

import Landing from './pages/Landing';
import Login from './pages/Login';
import TeacherDashboard from './pages/TeacherDashboard';
import TeacherAttendance from './pages/TeacherAttendance';
import TeacherMarks from './pages/TeacherMarks';
import TeacherNotes from './pages/TeacherNotes';
import TeacherAnnouncements from './pages/TeacherAnnouncements';
import TeacherStats from './pages/TeacherStats';
import StudentDashboard from './pages/StudentDashboard';
import StudentAttendance from './pages/StudentAttendance';
import StudentMarks from './pages/StudentMarks';
import StudentNotes from './pages/StudentNotes';
import StudentAnnouncements from './pages/StudentAnnouncements';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />

          {/* Teacher Routes */}
          <Route path="/teacher" element={<ProtectedRoute role="teacher"><DashboardLayout><TeacherDashboard /></DashboardLayout></ProtectedRoute>} />
          <Route path="/teacher/attendance" element={<ProtectedRoute role="teacher"><DashboardLayout><TeacherAttendance /></DashboardLayout></ProtectedRoute>} />
          <Route path="/teacher/marks" element={<ProtectedRoute role="teacher"><DashboardLayout><TeacherMarks /></DashboardLayout></ProtectedRoute>} />
          <Route path="/teacher/notes" element={<ProtectedRoute role="teacher"><DashboardLayout><TeacherNotes /></DashboardLayout></ProtectedRoute>} />
          <Route path="/teacher/announcements" element={<ProtectedRoute role="teacher"><DashboardLayout><TeacherAnnouncements /></DashboardLayout></ProtectedRoute>} />
          <Route path="/teacher/stats" element={<ProtectedRoute role="teacher"><DashboardLayout><TeacherStats /></DashboardLayout></ProtectedRoute>} />

          {/* Student Routes */}
          <Route path="/student" element={<ProtectedRoute role="student"><DashboardLayout><StudentDashboard /></DashboardLayout></ProtectedRoute>} />
          <Route path="/student/attendance" element={<ProtectedRoute role="student"><DashboardLayout><StudentAttendance /></DashboardLayout></ProtectedRoute>} />
          <Route path="/student/marks" element={<ProtectedRoute role="student"><DashboardLayout><StudentMarks /></DashboardLayout></ProtectedRoute>} />
          <Route path="/student/notes" element={<ProtectedRoute role="student"><DashboardLayout><StudentNotes /></DashboardLayout></ProtectedRoute>} />
          <Route path="/student/announcements" element={<ProtectedRoute role="student"><DashboardLayout><StudentAnnouncements /></DashboardLayout></ProtectedRoute>} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
