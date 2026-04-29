import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Theme } from '@carbon/react';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import MFASetup from './pages/MFASetup';
import MFAVerify from './pages/MFAVerify';
import Profile from './pages/ProfileEnhanced';
import Users from './pages/Users';
import BlockchainHistory from './pages/BlockchainHistory';
import AdminUserManagement from './pages/AdminUserManagement';
import StudentCourses from './pages/StudentCourses';
import CoursePlayer from './pages/CoursePlayer';
import TeacherCourseManagement from './pages/TeacherCourseManagement';
import TeacherStudentManagement from './pages/TeacherStudentManagement';
import AdminLogin from './pages/AdminLogin';
import TeacherLogin from './pages/TeacherLogin';
import StudentLogin from './pages/StudentLogin';
import { useAuthStore } from './store/authStore';

function ProtectedRoute({ children }) {
  const { isAuthenticated, token } = useAuthStore();
  
  if (!isAuthenticated || !token) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
}

function App() {
  return (
    <Theme theme="g100">
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/login/admin" element={<AdminLogin />} />
          <Route path="/login/teacher" element={<TeacherLogin />} />
          <Route path="/login/student" element={<StudentLogin />} />
          <Route path="/register" element={<Register />} />
          <Route path="/mfa-verify" element={<MFAVerify />} />
          
          <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route index element={<Dashboard />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="profile" element={<Profile />} />
            <Route path="mfa-setup" element={<MFASetup />} />
            <Route path="users" element={<Users />} />
            <Route path="blockchain" element={<BlockchainHistory />} />
            <Route path="admin/users" element={<AdminUserManagement />} />
            <Route path="courses" element={<StudentCourses />} />
            <Route path="courses/:courseId" element={<CoursePlayer />} />
            <Route path="teacher/courses" element={<TeacherCourseManagement />} />
            <Route path="teacher/students" element={<TeacherStudentManagement />} />
          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    </Theme>
  );
}

export default App;
