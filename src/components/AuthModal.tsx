import React, { useState } from 'react';
import { ShieldCheck, Mail, Lock, User as UserIcon, ArrowRight, X, Sparkles } from 'lucide-react';
import { UserRole } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (userRole: UserRole, email: string) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess,
}) => {
  const [tab, setTab] = useState<'login' | 'signup' | 'forgot'>('login');
  const [email, setEmail] = useState('sarah.chen@nexus.io');
  const [password, setPassword] = useState('••••••••••••');
  const [selectedRole, setSelectedRole] = useState<UserRole>('Admin');
  const [isResetSent, setIsResetSent] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (tab === 'forgot') {
      setIsResetSent(true);
      return;
    }
    onLoginSuccess(selectedRole, email);
    onClose();
  };

  const handleGoogleOAuth = () => {
    // Simulated Google OAuth SSO flow
    onLoginSuccess('Admin', 'google.user@nexus.io');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-fade-in" id="auth-modal-backdrop">
      <div className="w-full max-w-md bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl shadow-2xl overflow-hidden text-neutral-900 dark:text-neutral-100 relative">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 rounded-full hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
          id="auth-modal-close-btn"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-8">
          {/* Header Branding */}
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-500">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <span className="text-xl font-bold tracking-tight">Nexus<span className="text-emerald-500">CRM</span></span>
          </div>

          <h2 className="text-2xl font-bold tracking-tight mt-2">
            {tab === 'login' && 'Welcome back'}
            {tab === 'signup' && 'Create your workspace'}
            {tab === 'forgot' && 'Reset your password'}
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
            {tab === 'login' && 'Enter your credentials to access your sales workspace.'}
            {tab === 'signup' && 'Start managing enterprise pipelines with AI intelligence.'}
            {tab === 'forgot' && 'Enter your email address and we will send you a reset link.'}
          </p>

          {/* Form */}
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            
            {/* Role Switcher in Auth */}
            {(tab === 'login' || tab === 'signup') && (
              <div>
                <label className="block text-xs font-semibold text-neutral-600 dark:text-neutral-400 mb-1.5">
                  Select User Role Access
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Admin', 'Manager', 'Employee'] as UserRole[]).map(role => (
                    <button
                      type="button"
                      key={role}
                      onClick={() => setSelectedRole(role)}
                      className={`px-3 py-2 rounded-xl text-xs font-medium border transition-all ${
                        selectedRole === role
                          ? 'bg-emerald-500/10 border-emerald-500 text-emerald-600 dark:text-emerald-400 font-semibold'
                          : 'border-neutral-200 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
                      }`}
                      id={`auth-role-select-${role}`}
                    >
                      {role}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-neutral-600 dark:text-neutral-400 mb-1">
                Work Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-neutral-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700/80 rounded-xl text-sm focus:outline-none focus:border-emerald-500 dark:focus:border-emerald-500"
                  id="auth-email-input"
                />
              </div>
            </div>

            {tab !== 'forgot' && (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-neutral-600 dark:text-neutral-400">
                    Password
                  </label>
                  {tab === 'login' && (
                    <button
                      type="button"
                      onClick={() => { setTab('forgot'); setIsResetSent(false); }}
                      className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline"
                      id="forgot-password-link"
                    >
                      Forgot?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-neutral-400 absolute left-3.5 top-3" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-10 pr-4 py-2.5 bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-700/80 rounded-xl text-sm focus:outline-none focus:border-emerald-500 dark:focus:border-emerald-500"
                    id="auth-password-input"
                  />
                </div>
              </div>
            )}

            {tab === 'forgot' && isResetSent && (
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs rounded-xl">
                Reset instructions have been sent to <strong>{email}</strong>. Please check your inbox.
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 px-4 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-sm rounded-xl shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 transition-all mt-2"
              id="auth-submit-btn"
            >
              <span>
                {tab === 'login' && `Sign In as ${selectedRole}`}
                {tab === 'signup' && `Create ${selectedRole} Account`}
                {tab === 'forgot' && 'Send Reset Password Email'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Google OAuth Trigger */}
          {tab !== 'forgot' && (
            <div className="mt-6">
              <div className="relative flex items-center justify-center mb-4">
                <div className="border-t border-neutral-200 dark:border-neutral-800 w-full"></div>
                <span className="bg-white dark:bg-neutral-900 px-3 text-[11px] text-neutral-400 uppercase tracking-wider font-semibold absolute">
                  Or continue with
                </span>
              </div>

              <button
                type="button"
                onClick={handleGoogleOAuth}
                className="w-full py-2.5 px-4 bg-neutral-50 dark:bg-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-700/80 border border-neutral-200 dark:border-neutral-700/80 rounded-xl text-sm font-medium flex items-center justify-center gap-3 transition-colors text-neutral-700 dark:text-neutral-200"
                id="google-oauth-btn"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
                <span>Google OAuth Login</span>
              </button>
            </div>
          )}

          {/* Toggle Tab */}
          <div className="mt-6 text-center text-xs text-neutral-500">
            {tab === 'login' && (
              <p>
                Don't have an account?{' '}
                <button
                  onClick={() => setTab('signup')}
                  className="text-emerald-600 dark:text-emerald-400 font-semibold hover:underline"
                  id="switch-to-signup"
                >
                  Sign up
                </button>
              </p>
            )}
            {tab === 'signup' && (
              <p>
                Already have an account?{' '}
                <button
                  onClick={() => setTab('login')}
                  className="text-emerald-600 dark:text-emerald-400 font-semibold hover:underline"
                  id="switch-to-login"
                >
                  Log in
                </button>
              </p>
            )}
            {tab === 'forgot' && (
              <p>
                Remembered your password?{' '}
                <button
                  onClick={() => setTab('login')}
                  className="text-emerald-600 dark:text-emerald-400 font-semibold hover:underline"
                  id="switch-back-login"
                >
                  Back to login
                </button>
              </p>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};
