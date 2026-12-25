import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Globe, Mail, ArrowLeft, AlertCircle, Loader2, KeyRound, Lock, Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { authService } from '../services/authService';
import { RoutePath } from '../types';

const MIN_PASSWORD_LENGTH = 8;
const RESEND_COOLDOWN_SECONDS = 60;

type Step = 'request' | 'verify' | 'done';

export const ForgotPassword: React.FC = () => {
  const navigate = useNavigate();
  const { language } = useLanguage();

  const [step, setStep] = useState<Step>('request');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [cooldown, setCooldown] = useState(0);

  const copy = {
    title: language === 'cn' ? '找回密码' : 'Forgot password',
    subtitleRequest: language === 'cn'
      ? '输入注册时使用的邮箱，我们将向该邮箱发送验证码。'
      : 'Enter the email you registered with. We will send a verification code to it.',
    subtitleVerify: language === 'cn'
      ? '输入邮箱收到的验证码，并设置新密码。'
      : 'Enter the code from your inbox and set a new password.',
    subtitleDone: language === 'cn' ? '密码已重置。' : 'Your password has been reset.',
    emailLabel: language === 'cn' ? '邮箱' : 'Email',
    emailPlaceholder: language === 'cn' ? '请输入注册邮箱' : 'Enter your registered email',
    codeLabel: language === 'cn' ? '验证码' : 'Verification code',
    codePlaceholder: language === 'cn' ? '6 位数字验证码' : '6-digit code',
    newPasswordLabel: language === 'cn' ? '新密码' : 'New password',
    newPasswordPlaceholder: language === 'cn' ? `至少 ${MIN_PASSWORD_LENGTH} 位` : `At least ${MIN_PASSWORD_LENGTH} characters`,
    confirmPasswordLabel: language === 'cn' ? '确认新密码' : 'Confirm new password',
    confirmPasswordPlaceholder: language === 'cn' ? '再次输入新密码' : 'Re-enter the new password',
    sendCode: language === 'cn' ? '发送验证码' : 'Send verification code',
    resend: language === 'cn' ? '重新发送' : 'Resend code',
    resendIn: language === 'cn' ? '重新发送（{s} 秒）' : 'Resend in {s}s',
    submitReset: language === 'cn' ? '重置密码' : 'Reset password',
    back: language === 'cn' ? '返回登录' : 'Back to login',
    changeEmail: language === 'cn' ? '换个邮箱' : 'Use a different email',
    goLogin: language === 'cn' ? '去登录' : 'Go to login',
    submitting: language === 'cn' ? '提交中…' : 'Submitting...',
    sending: language === 'cn' ? '发送中…' : 'Sending...',
    emailRequired: language === 'cn' ? '请输入邮箱' : 'Please enter your email',
    emailInvalid: language === 'cn' ? '邮箱格式不正确' : 'Invalid email format',
    codeRequired: language === 'cn' ? '请输入 6 位数字验证码' : 'Please enter the 6-digit code',
    passwordTooShort: language === 'cn'
      ? `新密码至少 ${MIN_PASSWORD_LENGTH} 位`
      : `Password must be at least ${MIN_PASSWORD_LENGTH} characters`,
    passwordMismatch: language === 'cn' ? '两次输入的新密码不一致' : 'The two passwords do not match',
    codeSent: language === 'cn'
      ? '验证码已发送。如果该邮箱已注册，请在 {min} 分钟内查收（也请留意垃圾邮件）。'
      : 'Code sent. If this email is registered, check your inbox within {min} minutes (also check spam).',
    mailNotConfigured: language === 'cn'
      ? '当前环境未配置邮件服务器，验证码已写入后端日志，请联系管理员获取。'
      : 'Mail server is not configured in this environment. The code was written to the backend log; please contact an administrator.',
    resetSuccess: language === 'cn'
      ? '密码重置成功，请使用新密码登录。'
      : 'Password reset successfully. Please log in with your new password.',
  };

  const cooldownTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // 组件卸载时清掉倒计时，避免定时器泄漏和对已卸载组件 setState
  useEffect(() => {
    return () => {
      if (cooldownTimerRef.current) {
        clearInterval(cooldownTimerRef.current);
      }
    };
  }, []);

  const startCooldown = () => {
    if (cooldownTimerRef.current) {
      clearInterval(cooldownTimerRef.current);
    }
    setCooldown(RESEND_COOLDOWN_SECONDS);
    cooldownTimerRef.current = setInterval(() => {
      setCooldown((prev) => {
        if (prev <= 1) {
          if (cooldownTimerRef.current) {
            clearInterval(cooldownTimerRef.current);
            cooldownTimerRef.current = null;
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const sendCode = async () => {
    setError('');
    setMessage('');

    const trimmed = email.trim();
    if (!trimmed) {
      setError(copy.emailRequired);
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError(copy.emailInvalid);
      return;
    }

    setIsSubmitting(true);
    try {
      const resp = await authService.forgotPassword(trimmed);
      setStep('verify');
      startCooldown();
      setMessage(
        resp.mailConfigured
          ? copy.codeSent.replace('{min}', String(resp.expiresInMinutes ?? 10))
          : copy.mailNotConfigured
      );
    } catch (err: any) {
      setError(String(err?.message || 'Failed to send verification code'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const onRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await sendCode();
  };

  const onResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (!/^\d{6}$/.test(code.trim())) {
      setError(copy.codeRequired);
      return;
    }
    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      setError(copy.passwordTooShort);
      return;
    }
    if (newPassword !== confirmPassword) {
      setError(copy.passwordMismatch);
      return;
    }

    setIsSubmitting(true);
    try {
      await authService.resetPassword(email.trim(), code.trim(), newPassword);
      setStep('done');
      setMessage(copy.resetSuccess);
    } catch (err: any) {
      setError(String(err?.message || 'Failed to reset password'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const subtitle =
    step === 'request' ? copy.subtitleRequest : step === 'verify' ? copy.subtitleVerify : copy.subtitleDone;

  const inputClass =
    'w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all';

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-lg mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white border border-slate-200 rounded-none overflow-hidden">
          <div className="bg-slate-900 px-6 py-8 text-center">
            <div className="flex items-center justify-center mb-4">
              <Globe size={32} className="text-blue-400" />
            </div>
            <h1 className="text-xl font-semibold text-white mb-1">{copy.title}</h1>
            <p className="text-slate-400 text-sm">{subtitle}</p>
          </div>

          <div className="p-6">
            <button
              type="button"
              onClick={() => navigate(RoutePath.LOGIN)}
              className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900"
            >
              <ArrowLeft className="w-4 h-4" />
              {copy.back}
            </button>

            {error && (
              <div className="mt-4 flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-none text-red-700 text-sm">
                <AlertCircle size={18} className="flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {message && (
              <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-none text-green-700 text-sm">
                {message}
              </div>
            )}

            {step === 'request' && (
              <form onSubmit={onRequestSubmit} className="mt-4 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">{copy.emailLabel}</label>
                  <div className="relative">
                    <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={copy.emailPlaceholder}
                      className={inputClass}
                      disabled={isSubmitting}
                      autoComplete="email"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium rounded-none transition-colors flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      {copy.sending}
                    </>
                  ) : (
                    copy.sendCode
                  )}
                </button>
              </form>
            )}

            {step === 'verify' && (
              <form onSubmit={onResetSubmit} className="mt-4 space-y-4">
                <div className="text-sm text-slate-600">
                  {copy.emailLabel}: <span className="font-medium text-slate-900">{email.trim()}</span>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">{copy.codeLabel}</label>
                  <div className="relative">
                    <KeyRound size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={code}
                      onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                      placeholder={copy.codePlaceholder}
                      className={`${inputClass} tracking-widest font-mono`}
                      disabled={isSubmitting}
                      autoComplete="one-time-code"
                    />
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={sendCode}
                      disabled={isSubmitting || cooldown > 0}
                      className="text-sm text-blue-600 hover:text-blue-700 hover:underline disabled:text-slate-400 disabled:no-underline"
                    >
                      {cooldown > 0 ? copy.resendIn.replace('{s}', String(cooldown)) : copy.resend}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setStep('request');
                        setCode('');
                        setNewPassword('');
                        setConfirmPassword('');
                        setError('');
                        setMessage('');
                      }}
                      disabled={isSubmitting}
                      className="text-sm text-slate-500 hover:text-slate-700 hover:underline"
                    >
                      {copy.changeEmail}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">{copy.newPasswordLabel}</label>
                  <div className="relative">
                    <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder={copy.newPasswordPlaceholder}
                      className={`${inputClass} pr-12`}
                      disabled={isSubmitting}
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">{copy.confirmPasswordLabel}</label>
                  <div className="relative">
                    <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder={copy.confirmPasswordPlaceholder}
                      className={inputClass}
                      disabled={isSubmitting}
                      autoComplete="new-password"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium rounded-none transition-colors flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      {copy.submitting}
                    </>
                  ) : (
                    copy.submitReset
                  )}
                </button>
              </form>
            )}

            {step === 'done' && (
              <div className="mt-4 space-y-4">
                <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-200 rounded-none">
                  <CheckCircle2 size={20} className="text-emerald-600 flex-shrink-0" />
                  <span className="text-sm text-emerald-800">{copy.resetSuccess}</span>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(RoutePath.LOGIN)}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-none transition-colors"
                >
                  {copy.goLogin}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
