import { Navigate, Outlet } from 'react-router-dom';

function isAuthed() {
  return !!localStorage.getItem('token');
}

export default function ProtectedRoute() {
  return isAuthed() ? <Outlet /> : <Navigate to="/login" replace />;
}
