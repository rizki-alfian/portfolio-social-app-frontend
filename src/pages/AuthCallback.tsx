import { useEffect, useRef, useState } from 'react';
import { Navigate, useSearchParams } from 'react-router-dom';
import { finishGoogleLogin } from '../lib/googleLogin';

export default function AuthCallback() {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<'pending' | 'done' | 'error'>('pending');
  const started = useRef(false);

  useEffect(() => {
    // The code is single-use, and Strict Mode runs effects twice in development.
    if (started.current) return;
    started.current = true;

    const code = searchParams.get('code');
    if (!code) {
      setStatus('error');
      return;
    }
    finishGoogleLogin(code)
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
