import { Navigate, Route, Routes } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ExamList from './pages/ExamList';
import ExamPage from './pages/ExamPage';
import AdminDashboard from './pages/AdminDashboard';
function Protected({ children, role }) { const { user } = useAuth(); if (!user) return <Navigate to="/login" />; if (role && user.role !== role) return <Navigate to="/" />; return children; }
export default function App() { return <AuthProvider><MainLayout><Routes><Route path="/" element={<Dashboard />} /><Route path="/login" element={<Login />} /><Route path="/register" element={<Register />} /><Route path="/student" element={<Protected role="student"><Dashboard /></Protected>} /><Route path="/admin" element={<Protected role="admin"><AdminDashboard /></Protected>} /><Route path="/exams" element={<Protected><ExamList /></Protected>} /><Route path="/exams/:id" element={<Protected role="student"><ExamPage /></Protected>} /><Route path="*" element={<div className="rounded bg-white p-6 shadow">Page not found.</div>} /></Routes></MainLayout></AuthProvider>; }
