import { useEffect, useId, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Dna, Info, Lock, Mail, User, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { generateSalt, hashPassword } from '../../lib/authCrypto';
import { useBioStore } from '../../store/useBioStore';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const navigate = useNavigate();
  const titleId = useId();
  const errorId = useId();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const pressedOutsideRef = useRef(false);
  const { loginDemo, registerLocal, loginLocal, loginGoogleSim } = useBioStore();

  const [tab, setTab] = useState<'signin' | 'signup'>('signin');
  const [usernameOrEmail, setUsernameOrEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [forgotSent, setForgotSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    else if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  const completeAuth = () => {
    onClose();
    navigate('/app/overview');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setForgotSent(false);
    const trimmedUser = usernameOrEmail.trim();
    if (!trimmedUser) return setError('Please enter a username or email address.');
    if (!password) return setError('Please enter a password.');

    setSubmitting(true);
    try {
      if (tab === 'signup') {
        if (password.length < 6) return setError('Password must be at least 6 characters.');
        const salt = generateSalt();
        const passwordHash = await hashPassword(password, salt);
        const res = registerLocal(trimmedUser, passwordHash, salt, displayName || trimmedUser);
        if (!res.ok) return setError(res.error ?? 'Could not create account.');
        completeAuth();
      } else {
        const res = await loginLocal(trimmedUser, async (s, expected) => (await hashPassword(password, s)) === expected);
        if (!res.ok) return setError(res.error ?? 'Incorrect username or password');
        completeAuth();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const isOutside = (e: React.PointerEvent<HTMLDialogElement>) => {
    const r = dialogRef.current?.getBoundingClientRect();
    return r ? e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom : false;
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      onPointerDown={(e) => { pressedOutsideRef.current = isOutside(e); }}
      onPointerUp={(e) => { if (pressedOutsideRef.current && isOutside(e)) onClose(); pressedOutsideRef.current = false; }}
      className="glass-panel w-full max-w-md p-6 bg-white/94 relative m-auto"
    >
      <button type="button" onClick={onClose} aria-label="Close authentication modal" className="absolute top-4 right-4 rounded-full p-1.5 text-text-muted hover:bg-indigo-50">
        <X className="h-4 w-4" />
      </button>

      <div className="flex items-center gap-2.5 mb-3">
        <div className="h-9 w-9 rounded-full bg-gradient-to-br from-indigo-600 to-teal-500 text-white flex items-center justify-center">
          <Dna className="h-4 w-4" />
        </div>
        <div>
          <h1 id={titleId} className="text-lg font-bold text-text-primary">ProBioMatch Access</h1>
          <p className="text-xs text-text-muted">In-silico probiotic screening workspace</p>
        </div>
      </div>

      <div className="mb-3 rounded-xl bg-amber-50/90 border border-amber-200 px-3 py-2 flex items-center gap-2 text-xs font-semibold text-accent-warn">
        <Info className="h-4 w-4 shrink-0" />
        <span>Demo login only — not secure authentication</span>
      </div>

      <div className="grid grid-cols-2 gap-1 p-1 rounded-full bg-indigo-50/80 border border-indigo-100 mb-3">
        {(['signin', 'signup'] as const).map((m) => (
          <button key={m} type="button" onClick={() => { setTab(m); setError(null); }}
            className={`rounded-full py-1.5 text-xs font-semibold transition ${tab === m ? 'bg-white text-accent-primary shadow-sm' : 'text-text-secondary'}`}>
            {m === 'signin' ? 'Sign In' : 'Create Account'}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-3" noValidate>
        {tab === 'signup' && (
          <div>
            <label htmlFor="auth-display-name" className="block text-xs font-semibold text-text-secondary mb-1">Researcher Name</label>
            <div className="relative">
              <User className="h-4 w-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input id="auth-display-name" type="text" value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Dr. Researcher Name" className="w-full rounded-xl border border-indigo-200 bg-white/90 pl-9 pr-3 py-2 text-sm" />
            </div>
          </div>
        )}
        <div>
          <label htmlFor="auth-username" className="block text-xs font-semibold text-text-secondary mb-1">Username or Email</label>
          <div className="relative">
            <Mail className="h-4 w-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input id="auth-username" type="text" autoFocus autoComplete="username" aria-invalid={error ? true : undefined} aria-describedby={error ? errorId : undefined}
              value={usernameOrEmail} onChange={(e) => setUsernameOrEmail(e.target.value)} placeholder="researcher@lab.org" className="w-full rounded-xl border border-indigo-200 bg-white/90 pl-9 pr-3 py-2 text-sm" />
          </div>
        </div>
        <div>
          <div className="flex items-center justify-between mb-1">
            <label htmlFor="auth-password" className="block text-xs font-semibold text-text-secondary">Password</label>
            {tab === 'signin' && (
              <button type="button" onClick={() => { setForgotSent(true); setError(null); }} className="text-[11px] font-semibold text-accent-primary hover:underline">Forgot Password?</button>
            )}
          </div>
          <div className="relative">
            <Lock className="h-4 w-4 text-text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input id="auth-password" type="password" autoComplete={tab === 'signup' ? 'new-password' : 'current-password'} aria-invalid={error ? true : undefined} aria-describedby={error ? errorId : undefined}
              value={password} onChange={(e) => setPassword(e.target.value)} placeholder={tab === 'signup' ? 'At least 6 characters' : 'Enter password'} className="w-full rounded-xl border border-indigo-200 bg-white/90 pl-9 pr-3 py-2 text-sm" />
          </div>
        </div>
        {error && <div id={errorId} role="alert" className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 flex items-center gap-2 text-xs font-medium text-accent-flag"><AlertCircle className="h-4 w-4 shrink-0" /><span>{error}</span></div>}
        {forgotSent && <div role="status" className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 flex items-start gap-2 text-xs text-accent-safe"><CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" /><span>Demo reset notice: Credentials live in local storage only. Register a new account or use Demo Researcher below.</span></div>}
        <button type="submit" disabled={submitting} className="w-full iridescent-cta rounded-xl py-2.5 text-sm font-semibold disabled:opacity-60">
          {submitting ? 'Verifying...' : tab === 'signin' ? 'Sign In to Workspace' : 'Create Demo Account'}
        </button>
      </form>

      <div className="my-3 flex items-center gap-3"><div className="h-px flex-1 bg-indigo-100" /><span className="text-[11px] text-text-muted">or</span><div className="h-px flex-1 bg-indigo-100" /></div>
      <div className="space-y-2">
        <button type="button" onClick={() => { loginGoogleSim(); completeAuth(); }} className="w-full flex items-center justify-center gap-2 rounded-xl border border-indigo-200 bg-white py-2 text-xs font-semibold text-text-primary hover:bg-indigo-50/50">
          <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" /><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" /><path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" /><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" /></svg>
          Continue with Google
        </button>
        <button type="button" onClick={() => { loginDemo(); completeAuth(); }} className="w-full rounded-xl border border-indigo-200 bg-gradient-to-r from-indigo-50 via-teal-50 to-purple-50 py-2 text-xs font-semibold text-accent-primary">
          1-Click Demo Researcher (Nahyan Bin Nawaf)
        </button>
      </div>
    </dialog>
  );
}
