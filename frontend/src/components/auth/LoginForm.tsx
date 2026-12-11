import React, { useState } from 'react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { BrandMark } from '../layout/Sidebar';
import { useAuthStore } from '../../store/authStore';
import { useAppStore } from '../../store/appStore';
import { initiateGoogleOAuth, handleGoogleCallback } from '../../lib/api/auth';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ROUTES } from '../../lib/constants';
import { Chrome, User } from 'lucide-react';

export const LoginForm: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { setAuth, setGuestMode } = useAuthStore();
  const { addToast } = useAppStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Handle OAuth callback
  React.useEffect(() => {
    const code = searchParams.get('code');
    if (code) {
      handleOAuthCallback(code);
    }
  }, [searchParams]);

  const handleOAuthCallback = async (code: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const authData = await handleGoogleCallback(code);
      setAuth(authData);
      addToast({
        type: 'success',
        title: 'Login Successful',
        message: 'Welcome to Host Vault!',
      });
      navigate(ROUTES.SETUP);
    } catch (err: any) {
      setError(err.message || 'Failed to complete login');
      addToast({
        type: 'error',
        title: 'Login Failed',
        message: err.message || 'Failed to complete login',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const oauthUrl = await initiateGoogleOAuth();
      // In a desktop app, this would open the system browser
      // For now, we'll redirect to the URL
      window.location.href = oauthUrl;
    } catch (err: any) {
      setError(err.message || 'Failed to initiate Google login');
      addToast({
        type: 'error',
        title: 'Login Failed',
        message: err.message || 'Failed to initiate Google login',
      });
      setIsLoading(false);
    }
  };

  const handleGuestMode = () => {
    setGuestMode(true);
    addToast({
      type: 'info',
      title: 'Guest Mode Enabled',
      message: 'You can use all features except cloud sync',
    });
    navigate(ROUTES.DASHBOARD);
  };

  return (
    <div className="animate-rise relative w-full max-w-[400px] rounded-[var(--r-xl)] border border-[var(--hair-strong)] bg-[var(--panel)] p-8 shadow-pop">
      <div className="mb-7">
        <BrandMark size={40} />
        <h2 className="mt-5 text-2xl font-semibold tracking-[-0.022em] text-text-primary">Open your vault</h2>
        <p className="mt-1.5 text-sm text-text-secondary">Sign in to sync hosts across devices, or work locally as a guest.</p>
      </div>

      {error && (
        <div className="mb-4 rounded-[var(--r-md)] border border-danger/40 bg-danger/10 p-3" role="alert">
          <p className="text-[13px] text-danger">{error}</p>
        </div>
      )}

      <div className="space-y-3">
        <Button variant="primary" size="lg" className="w-full" onClick={handleGoogleLogin} isLoading={isLoading} leftIcon={<Chrome size={18} />}>
          Continue with Google
        </Button>

        <div className="flex items-center gap-3 py-1 text-xs text-text-muted">
          <span className="h-px flex-1 bg-[var(--hair)]" />or<span className="h-px flex-1 bg-[var(--hair)]" />
        </div>

        <Button variant="secondary" size="lg" className="w-full" onClick={handleGuestMode} leftIcon={<User size={18} />}>
          Continue as guest
        </Button>
      </div>

      <p className="mt-5 text-[13px] leading-relaxed text-text-muted">
        <span className="font-medium text-text-secondary">Guest vaults stay on this device.</span> Every feature works except cloud sync.
      </p>
      <p className="mt-6 text-xs text-text-muted">By continuing you agree to the Terms of Service and Privacy Policy.</p>
    </div>
  );
};
