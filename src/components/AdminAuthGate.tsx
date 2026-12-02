import React, { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { BrandLogo } from './BrandMark';

interface AdminAuthGateProps {
  onAuthenticated: () => void;
  onBackToStorefront: () => void;
}

// Validation constants (kept strictly internal; never rendered in the UI)
const ADMIN_EMAIL = 'admin@irmaazstore.com';
const ADMIN_PASS = 'Irmaaz@2026#Lahore';

export function AdminAuthGate({ onAuthenticated, onBackToStorefront }: AdminAuthGateProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      email.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase() &&
      password === ADMIN_PASS
    ) {
      setError('');
      onAuthenticated();
      return;
    }
    setError('Invalid administrator email or password. Access denied.');
  };

  return (
    <div className="min-h-screen bg-[#F6F8F7] flex flex-col items-center justify-center p-5">
      <div className="w-full max-w-md bg-white border border-[#E2E8E4] rounded-2xl shadow-lg p-7 sm:p-9 space-y-6">
        <div className="flex flex-col items-center text-center space-y-3">
          <BrandLogo variant="light" />
          <div>
            <h1 className="font-display text-2xl font-bold text-[#112218]">
              Store Management Access
            </h1>
            <p className="text-xs text-[#55665C] mt-1">
              Sign in with authorized administrator credentials to open the control console.
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 font-medium text-center"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-xs font-semibold text-[#112218] mb-1.5">
              Administrator Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#55665C] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter administrator email"
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl focus:outline-none focus:border-[#0E4D2D] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label htmlFor="admin-pass" className="block text-xs font-semibold text-[#112218] mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#55665C] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="admin-pass"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full pl-10 pr-11 py-2.5 text-sm bg-[#F6F8F7] border border-[#E2E8E4] rounded-xl focus:outline-none focus:border-[#0E4D2D] focus:bg-white"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#55665C] hover:text-[#112218] cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full min-h-[44px] py-3 bg-[#0E4D2D] text-white text-xs font-bold uppercase tracking-wider rounded-full hover:bg-[#09361F] transition-colors cursor-pointer"
          >
            Sign In to Admin Panel
          </button>
        </form>

        <div className="pt-4 border-t border-[#E2E8E4] text-center">
          <button
            type="button"
            onClick={onBackToStorefront}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#55665C] hover:text-[#0E4D2D] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Return to Storefront
          </button>
        </div>
      </div>
    </div>
  );
}
