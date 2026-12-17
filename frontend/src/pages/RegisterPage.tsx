import React, { useState } from 'react';
import { Mail, Lock, User as UserIcon, ArrowRight, Eye, EyeOff, Loader2, AlertCircle } from 'lucide-react';

interface RegisterPageProps {
  onRegisterSuccess: (fullName: string, email: string, password: string) => Promise<void>;
  onNavigateLogin: () => void;
}

export const RegisterPage: React.FC<RegisterPageProps> = ({ onRegisterSuccess, onNavigateLogin }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Password strength scoring
  const calculateStrength = (pwd: string) => {
    let score = 0;
    if (pwd.length >= 8) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;
    return score;
  };

  const strength = calculateStrength(password);
  const strengthLabels = ['Too Weak', 'Weak', 'Fair', 'Strong', 'Ultra Secure'];
  const strengthColors = ['#64748b', '#ef4444', '#f59e0b', 'var(--brand-red)', '#10b981'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: { [key: string]: string } = {};
    setApiError(null);

    if (!name.trim()) newErrors.name = 'Full name is required';
    if (!email || !/\S+@\S+\.\S+/.test(email)) newErrors.email = 'Valid email is required';
    if (password.length < 8) newErrors.password = 'Password must be at least 8 characters';
    if (password !== confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
    if (!agreedTerms) newErrors.terms = 'Please accept terms to continue';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsLoading(true);
    try {
      await onRegisterSuccess(name.trim(), email.trim(), password);
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Unable to create account. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '85vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem 1rem'
    }}>
      <div 
        className="glass-panel animate-slide-up"
        style={{
          width: '100%',
          maxWidth: '500px',
          padding: '2.5rem 2.2rem',
          background: 'var(--surface-card)',
          border: '1px solid var(--border-light)',
          position: 'relative'
        }}
      >
        {/* Ambient Glow */}
        <div style={{
          position: 'absolute',
          top: '-15%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '240px',
          height: '240px',
          background: 'radial-gradient(circle, rgba(193, 18, 31, 0.12) 0%, rgba(232, 93, 47, 0.08) 50%, transparent 70%)',
          filter: 'blur(40px)',
          pointerEvents: 'none'
        }} />

        {/* Brand Header with ShivShakti Logo */}
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <div style={{
            width: '68px',
            height: '68px',
            borderRadius: '50%',
            overflow: 'hidden',
            margin: '0 auto 0.75rem',
            background: 'radial-gradient(circle, #ffffff 10%, #ececec 100%)',
            border: '2px solid rgba(230, 57, 70, 0.4)',
            boxShadow: '0 0 18px rgba(230, 57, 70, 0.35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <img 
              src="/assets/arthshakti-logo.png" 
              alt="ArthShakti ShivShakti Official Logo" 
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain'
              }}
            />
          </div>

          <h2 style={{
            fontSize: '1.65rem',
            fontWeight: 800,
            color: 'var(--text-primary)',
            fontFamily: 'var(--font-display)',
            letterSpacing: '-0.02em',
            marginBottom: '0.2rem'
          }}>
            Create Your Account
          </h2>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            Start your financial power journey with ArthShakti
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
          {/* Full Name */}
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
              Full Name *
            </label>
            <div style={{ position: 'relative' }}>
              <UserIcon size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="text"
                placeholder="e.g. ujjwal dubey"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) setErrors({ ...errors, name: '' });
                }}
                className="glass-input"
                style={{ paddingLeft: '2.5rem' }}
              />
            </div>
            {errors.name && <span style={{ fontSize: '0.74rem', color: '#f87171', marginTop: '3px', display: 'block' }}>{errors.name}</span>}
          </div>

          {/* Email */}
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
              Email Address *
            </label>
            <div style={{ position: 'relative' }}>
              <Mail size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="email"
                placeholder="you@domain.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors({ ...errors, email: '' });
                }}
                className="glass-input"
                style={{ paddingLeft: '2.5rem' }}
              />
            </div>
            {errors.email && <span style={{ fontSize: '0.74rem', color: '#f87171', marginTop: '3px', display: 'block' }}>{errors.email}</span>}
          </div>

          {/* Password & Strength Meter */}
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
              Password *
            </label>
            <div style={{ position: 'relative' }}>
              <Lock size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Create a strong password (min 8 chars)"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) setErrors({ ...errors, password: '' });
                }}
                className="glass-input"
                style={{ paddingLeft: '2.5rem', paddingRight: '2.5rem' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: 'absolute',
                  right: '0.85rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer'
                }}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {/* Live Password Strength Indicator */}
            {password.length > 0 && (
              <div style={{ marginTop: '0.45rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', marginBottom: '0.25rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Strength:</span>
                  <span style={{ color: strengthColors[strength], fontWeight: 700 }}>
                    {strengthLabels[strength]}
                  </span>
                </div>
                <div style={{ width: '100%', height: '4px', background: 'rgba(0, 0, 0, 0.06)', borderRadius: '9999px', overflow: 'hidden' }}>
                  <div style={{
                    width: `${(strength / 4) * 100}%`,
                    height: '100%',
                    backgroundColor: strengthColors[strength],
                    transition: 'all 0.3s ease'
                  }} />
                </div>
              </div>
            )}
            {errors.password && <span style={{ fontSize: '0.74rem', color: '#f87171', marginTop: '3px', display: 'block' }}>{errors.password}</span>}
          </div>

          {/* Confirm Password */}
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.35rem' }}>
              Confirm Password *
            </label>
            <div style={{ position: 'relative' }}>
              <Lock size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Re-enter password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: '' });
                }}
                className="glass-input"
                style={{ paddingLeft: '2.5rem' }}
              />
            </div>
            {errors.confirmPassword && <span style={{ fontSize: '0.74rem', color: '#f87171', marginTop: '3px', display: 'block' }}>{errors.confirmPassword}</span>}
          </div>

          {/* Terms Agreement */}
          <div>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
              <input
                type="checkbox"
                id="terms"
                checked={agreedTerms}
                onChange={(e) => {
                  setAgreedTerms(e.target.checked);
                  if (errors.terms) setErrors({ ...errors, terms: '' });
                }}
                style={{ accentColor: 'var(--brand-red)', marginTop: '3px', cursor: 'pointer' }}
              />
              <label htmlFor="terms" style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.4, cursor: 'pointer' }}>
                I agree to the ArthShakti Terms of Service, Account Aggregator consent guidelines, and Privacy Policy.
              </label>
            </div>
            {errors.terms && <span style={{ fontSize: '0.74rem', color: '#f87171', marginTop: '3px', display: 'block' }}>{errors.terms}</span>}
          </div>

          {/* API Error Banner */}
          {apiError && (
            <div style={{
              padding: '0.75rem 0.9rem',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid rgba(239, 68, 68, 0.35)',
              color: '#f87171',
              fontSize: '0.8rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              <AlertCircle size={16} style={{ flexShrink: 0 }} />
              <span>{apiError}</span>
            </div>
          )}

          {/* Register Submit */}
          <button
            type="submit"
            disabled={isLoading}
            className="btn-primary"
            style={{ width: '100%', padding: '0.8rem', fontSize: '0.92rem', marginTop: '0.4rem', opacity: isLoading ? 0.75 : 1 }}
          >
            {isLoading ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Creating Account...
              </>
            ) : (
              <>
                Create Free Account <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        {/* Link back to login */}
        <div style={{ textAlign: 'center', marginTop: '1.4rem', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
          Already have an account?{' '}
          <button
            onClick={onNavigateLogin}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--brand-red)',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            Sign In
          </button>
        </div>
      </div>
    </div>
  );
};
