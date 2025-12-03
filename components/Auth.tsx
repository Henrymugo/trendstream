
import React, { useState, useEffect } from 'react';
import { Button } from './Button';
import { Input } from './Input';

interface AuthProps {
  mode: 'login' | 'signup' | 'admin_login';
  onAuthSuccess: (email: string) => void;
  onSwitchMode?: () => void;
}

export const Auth: React.FC<AuthProps> = ({ mode, onAuthSuccess, onSwitchMode }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isBiometricAvailable, setIsBiometricAvailable] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Check if device supports biometrics (simulated check)
    if (window.PublicKeyCredential && mode !== 'admin_login') {
      setIsBiometricAvailable(true);
    }
  }, [mode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      onAuthSuccess(email);
    }, 1500);
  };

  const handleBiometricAuth = async () => {
    // Simulate Biometric Challenge
    setIsLoading(true);
    try {
      // In a real app, we would use navigator.credentials.get() here.
      await new Promise(resolve => setTimeout(resolve, 1000));
      onAuthSuccess('biometric_user@example.com');
    } catch (e) {
      alert("Biometric authentication failed");
    } finally {
      setIsLoading(false);
    }
  };

  const getTitle = () => {
    if (mode === 'admin_login') return 'Admin Portal';
    return mode === 'login' ? 'Welcome Back' : 'Create Account';
  };

  const getDescription = () => {
    if (mode === 'admin_login') return 'Authorized personnel only.';
    return mode === 'login' 
      ? 'Enter your credentials to access trends.' 
      : 'Join thousands of trend watchers today.';
  };

  return (
    <div className="max-w-md mx-auto mt-10">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
             {mode === 'admin_login' ? <span className="text-4xl">🛡️</span> : <span className="text-4xl">👋</span>}
          </div>
          <h2 className="text-3xl font-bold text-white mb-2">
            {getTitle()}
          </h2>
          <p className="text-slate-400">
            {getDescription()}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <Input 
            label="Email Address" 
            type="email" 
            placeholder={mode === 'admin_login' ? "admin@trendstream.com" : "you@example.com"}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input 
            label="Password" 
            type="password" 
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          
          <Button type="submit" fullWidth isLoading={isLoading}>
            {mode === 'signup' ? 'Sign Up' : 'Log In'}
          </Button>
        </form>

        {mode === 'login' && isBiometricAvailable && (
          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-800"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-slate-900 text-slate-500">Or continue with</span>
              </div>
            </div>
            
            <button 
              type="button"
              onClick={handleBiometricAuth}
              disabled={isLoading}
              className="mt-4 w-full flex items-center justify-center gap-3 px-4 py-3 border border-slate-700 rounded-xl hover:bg-slate-800 transition-colors text-slate-300"
            >
              <span className="text-2xl">👆</span>
              <span className="font-medium">Fingerprint / FaceID</span>
            </button>
          </div>
        )}

        {mode !== 'admin_login' && onSwitchMode && (
          <div className="mt-8 text-center text-sm">
            <span className="text-slate-400">
              {mode === 'login' ? "Don't have an account? " : "Already have an account? "}
            </span>
            <button 
              type="button"
              onClick={onSwitchMode}
              className="text-indigo-400 hover:text-indigo-300 font-medium"
            >
              {mode === 'login' ? 'Sign up' : 'Log in'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
