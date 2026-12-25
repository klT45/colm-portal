import React, { useState } from 'react';
import { Globe, User, Lock, Eye, EyeOff, AlertCircle, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { RoutePath } from '../types';

interface LoginProps {
  onClose: () => void;
  onSuccess?: () => void;
  variant?: 'modal' | 'page';
}

export const Login: React.FC<LoginProps> = ({ onClose, onSuccess, variant = 'modal' }) => {
  const { t } = useLanguage();
  const { login } = useAuth();
  const navigate = useNavigate();
  
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [rememberMe, setRememberMe] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!username.trim() || !password.trim()) {
      setError(t('login.error.required'));
      return;
    }

    setIsLoading(true);
    try {
      const loggedInUser = await login(username, password);
      if (loggedInUser.role === 'admin') {
        navigate('/admin', { replace: true });
        return;
      }
      
      if (onSuccess) {
        onSuccess();
      } else {
        onClose();
      }
    } catch (err: any) {
      setError(err.message || t('login.error.invalid'));
    } finally {
      setIsLoading(false);
    }
  };

  const cardContent = (
    <>
      <div className="bg-slate-900 px-6 py-8 text-center">
        <div className="mb-4 flex items-center justify-center">
          <Globe size={32} className="text-blue-400" />
        </div>
        <h2 className="mb-1 text-xl font-semibold text-white">
          {t('login.title')}
        </h2>
        <p className="text-sm text-slate-400">
          {t('login.subtitle')}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 p-6">
        {error && (
          <div className="flex items-center gap-2 rounded-none border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <AlertCircle size={18} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            {t('login.username')}
          </label>
          <div className="relative">
            <User size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder={t('login.usernamePlaceholder')}
              className="w-full rounded-none border border-slate-300 py-2.5 pl-10 pr-4 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-colors"
              disabled={isLoading}
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            {t('login.password')}
          </label>
          <div className="relative">
            <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t('login.passwordPlaceholder')}
              className="w-full rounded-none border border-slate-300 py-2.5 pl-10 pr-12 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-colors"
              disabled={isLoading}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 rounded-none border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm text-slate-600">{t('login.rememberMe')}</span>
          </label>
          <button
            type="button"
            className="text-sm text-blue-600 hover:text-blue-700 hover:underline"
            onClick={() => navigate(RoutePath.FORGOT_PASSWORD)}
          >
            {t('login.forgotPassword')}
          </button>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="flex w-full items-center justify-center gap-2 rounded-none bg-blue-600 py-3 font-medium text-white transition-colors hover:bg-blue-700 disabled:bg-blue-400"
        >
          {isLoading ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              {t('login.loggingIn')}
            </>
          ) : (
            t('login.submit')
          )}
        </button>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-200"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="bg-white px-2 text-slate-500">{t('login.or')}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate(RoutePath.REGISTER)}
          className="w-full rounded-none border border-slate-300 py-2.5 font-medium text-slate-700 transition-colors hover:border-slate-400"
        >
          {t('Go to Register')}
        </button>

        <div className="rounded-none bg-slate-50 p-4 text-center">
          <p className="mb-2 text-sm text-slate-600">
            {t('login.guestInfo')}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="text-sm font-medium text-blue-600 hover:text-blue-700"
          >
            {t('login.continueAsGuest')}
          </button>
        </div>
      </form>

      <div className="border-t border-slate-100 bg-slate-50 px-6 py-4">
        <p className="text-center text-xs text-slate-500">
          {t('login.helpText')}{' '}
          <a href="mailto:support@research.edu.cn" className="text-blue-600 hover:underline">
            support@research.edu.cn
          </a>
        </p>
      </div>
    </>
  );

  if (variant === 'page') {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-7xl items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="w-full max-w-md overflow-hidden rounded-none border border-slate-200 bg-white shadow-lg">
          {cardContent}
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative mx-4 max-h-[92vh] w-full max-w-md overflow-y-auto rounded-none bg-white shadow-2xl">
        {cardContent}
      </div>
    </div>
  );
};
