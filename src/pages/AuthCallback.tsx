import { useEffect, useState } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import { completeGoogleLogin } from '../lib/api';

export default function AuthCallback() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<'pending' | 'done' | 'error'>('pending');

  useEffect(() => {
    const token = searchParams.get('token');
    if (!token) {
      setStatus('error');
      return;
    }
    completeGoogleLogin(token)
      .then(() => setStatus('done'))
      .catch(() => setStatus('error'));
  }, [searchParams]);

  if (status === 'done') return <Navigate to="/" replace />;
  if (status === 'error') return <Navigate to="/login" replace />;

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <p className="text-sm text-gray-500">Signing you in…</p>
    </div>
  );
}
