import { BrandLogo, BrandWordmark } from "../BrandMark";
import { LanguageToggle } from "../LanguageToggle";
import { useTranslation } from "react-i18next";
import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { X, Eye, EyeOff, AlertCircle, Check } from 'lucide-react';

interface AuthDialogProps {
  mode: 'login' | 'register';
}

export function AuthDialog({ mode }: AuthDialogProps) {
  const { t } = useTranslation();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { login, register, isAuthenticated } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [apiError, setApiError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  
  // Track if password field was touched for the length hint
  const [passwordTouched, setPasswordTouched] = useState(false);

  // If already authenticated and landing here, redirect to dashboard or requested page
  useEffect(() => {
    if (isAuthenticated) {
      const from = location.state?.from?.pathname || '/dashboard';
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, location.state]);

  // Handle open/close of native dialog
  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  }, [mode]);

  const handleClose = () => {
    const dialog = dialogRef.current;
    if (dialog) dialog.close();
    navigate('/'); // Close to home
  };

  const onBackdropClick = (e: React.MouseEvent) => {
    if (e.target === dialogRef.current) {
      handleClose();
    }
  };

  const [prevMode, setPrevMode] = useState(mode);
  
  if (mode !== prevMode) {
    setPrevMode(mode);
    setEmail('');
    setPassword('');
    setName('');
    setConfirmPassword('');
    setApiError('');
    setFieldErrors({});
    setShowPassword(false);
    setPasswordTouched(false);
  }

  const toggleMode = (e: React.MouseEvent) => {
    e.preventDefault();
    const nextMode = mode === 'login' ? 'register' : 'login';
    navigate(`/${nextMode}`, { replace: true, state: location.state });
  };

  const validate = (): boolean => {
    const errors: Record<string, string> = {};
    if (mode === 'register') {
      if (!name.trim()) errors.name = 'auth.nameRequired';
      if (password.length < 8) errors.password = 'auth.passwordMin';
      if (password !== confirmPassword) errors.confirmPassword = 'auth.passwordMismatch';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError('');
    if (!validate()) return;

    setLoading(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register(name, email, password);
      }
      
      const from = location.state?.from?.pathname || '/dashboard';
      navigate(from, { replace: true });
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : t("auth.unexpected");
      setApiError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const titleId = "auth-dialog-title";
  const descId = "auth-dialog-desc";

  const isLogin = mode === 'login';

  return (
    <dialog
      ref={dialogRef}
      onCancel={handleClose}
      onClick={onBackdropClick}
      aria-labelledby={titleId}
      aria-describedby={descId}
      className="backdrop:bg-black/60 backdrop:backdrop-blur-sm bg-transparent p-0 m-auto border-none overflow-visible max-h-none"
    >
      <style>{`
        .auth-dialog-panel {
          scrollbar-width: thin;
          scrollbar-color: var(--lp-border-strong) transparent;
          scrollbar-gutter: stable;
        }
        .auth-dialog-panel::-webkit-scrollbar {
          width: 8px;
        }
        .auth-dialog-panel::-webkit-scrollbar-track {
          background: transparent;
        }
        .auth-dialog-panel::-webkit-scrollbar-thumb {
          background-color: var(--lp-border-strong);
          border-radius: 4px;
        }
      `}</style>

      <div className="auth-dialog-panel w-[calc(100vw-2rem)] max-w-md max-h-[calc(100dvh-2rem)] overflow-y-auto overscroll-contain bg-lp-surface text-lp-text border border-lp-border rounded-xl shadow-lg relative pt-6 px-6 pb-0 sm:pt-8 sm:px-8 [@media(max-height:720px)]:pt-5 [@media(max-height:720px)]:px-5">
        
        <button
          onClick={handleClose}
          aria-label={t("ui.close")}
          className="absolute top-4 end-4 w-10 h-10 flex items-center justify-center text-lp-muted hover:text-lp-text hover:bg-lp-surface-2 rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-lp-primary z-10 bg-lp-surface/50 backdrop-blur-sm"
        >
          <X size={20} />
        </button>

        <div className="flex items-center gap-2 mb-6 [@media(max-height:720px)]:mb-4">
          <div className="w-8 h-8 rounded bg-lp-text text-lp-canvas font-bold flex items-center justify-center text-sm">
            <BrandLogo className="w-6 h-6 invert dark:invert-0" />
          </div>
          <BrandWordmark className="text-lg font-bold tracking-tight text-lp-text" badgeClassName="text-lp-ai ms-1 text-[10px] px-1.5 py-0.5 rounded bg-lp-ai-soft font-medium" />
        </div>

        <LanguageToggle className="absolute end-16 top-4 min-h-10 rounded-lg px-2 text-sm font-semibold text-lp-muted hover:bg-lp-surface-2" />

        <h2 id={titleId} className="text-2xl [@media(max-height:720px)]:text-xl font-bold mb-2">
          {isLogin ? t("ui.welcomeBack") : t("ui.createYourAccount")}
        </h2>
        <p id={descId} className="text-lp-muted mb-6 [@media(max-height:720px)]:mb-4">
          {isLogin 
            ? t("ui.signInToContinueToYourCourses")
            : t("ui.joinACourseOrStartTeachingIn")}
        </p>

        {isLogin && location.state?.passwordReset === true && (
          <p role="status" className="mb-4 rounded-lg bg-lp-surface-2 p-3 text-sm">{t("recovery.resetSuccess")}</p>
        )}

        {apiError && (
          <div role="alert" className="mb-6 [@media(max-height:720px)]:mb-4 bg-lp-warn-soft border border-lp-warn/20 text-lp-warn px-4 py-3 rounded-lg text-sm flex items-start gap-3">
            <AlertCircle size={18} className="shrink-0 mt-0.5" />
            <span>{apiError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col">
          <div className="space-y-4 [@media(max-height:720px)]:space-y-3 pb-4">
            {!isLogin && (
              <div>
                <label htmlFor="name-input" className="block text-sm font-medium text-lp-text mb-1.5">
                  {t("ui.fullName")}</label>
                <input
                  id="name-input"
                  type="text"
                  autoComplete="name"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className={`w-full h-11 [@media(max-height:720px)]:h-10 bg-lp-canvas text-lp-text text-base border rounded-lg px-3.5 focus:outline-none focus:border-lp-primary focus:ring-2 focus:ring-lp-primary/50 transition-all placeholder:text-lp-muted ${fieldErrors.name ? 'border-lp-warn' : 'border-lp-border-strong'}`}
                  placeholder={t("ui.yourFullName")}
                  aria-invalid={!!fieldErrors.name}
                  aria-describedby={fieldErrors.name ? "name-error" : undefined}
                  autoFocus={!isLogin}
                />
                {fieldErrors.name && (
                  <p id="name-error" className="mt-1.5 text-sm text-lp-warn flex items-center gap-1.5">
                    <AlertCircle size={14} /> {t(fieldErrors.name)}
                  </p>
                )}
              </div>
            )}

            <div>
              <label htmlFor="email-input" className="block text-sm font-medium text-lp-text mb-1.5">
                {t("ui.emailAddress")}</label>
              <input
                id="email-input"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full h-11 [@media(max-height:720px)]:h-10 bg-lp-canvas text-lp-text text-base border border-lp-border-strong rounded-lg px-3.5 focus:outline-none focus:border-lp-primary focus:ring-2 focus:ring-lp-primary/50 transition-all placeholder:text-lp-muted"
                placeholder="you@university.edu"
                autoFocus={isLogin}
              />
            </div>

            <div>
              <label htmlFor="password-input" className="block text-sm font-medium text-lp-text mb-1.5">
                {t("ui.password")}</label>
              <div className="relative">
                <input
                  id="password-input"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isLogin ? "current-password" : "new-password"}
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  onBlur={() => setPasswordTouched(true)}
                  className={`w-full h-11 [@media(max-height:720px)]:h-10 bg-lp-canvas text-lp-text text-base border rounded-lg ps-3.5 pe-10 focus:outline-none focus:border-lp-primary focus:ring-2 focus:ring-lp-primary/50 transition-all placeholder:text-lp-muted ${fieldErrors.password ? 'border-lp-warn' : 'border-lp-border-strong'}`}
                  placeholder={isLogin ? t("ui.yourPassword") : t("ui.createAPassword")}
                  aria-invalid={!!fieldErrors.password}
                  aria-describedby={fieldErrors.password ? "password-error" : (!isLogin ? "password-hint" : undefined)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? t("ui.hidePassword") : t("ui.showPassword")}
                  aria-pressed={showPassword}
                  className="absolute end-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-lp-muted hover:text-lp-text rounded-md focus-visible:outline-2 focus-visible:outline-lp-primary"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {fieldErrors.password && (
                <p id="password-error" className="mt-1.5 text-sm text-lp-warn flex items-center gap-1.5">
                  <AlertCircle size={14} /> {t(fieldErrors.password)}
                </p>
              )}
              {!isLogin && !fieldErrors.password && (
                <p id="password-hint" className={`mt-1.5 text-sm flex items-center gap-1.5 ${
                  password.length >= 8 ? 'text-lp-success' : (passwordTouched && password.length > 0 ? 'text-lp-warn' : 'text-lp-muted')
                }`}>
                  {password.length >= 8 && <Check size={14} />}
                  {t("ui.atLeast8Characters")}</p>
              )}
            </div>

            {isLogin && (
              <Link to="/forgot-password" className="inline-block text-sm font-medium text-lp-primary hover:underline">
                {t("recovery.forgotTitle")}
              </Link>
            )}

            {!isLogin && (
              <div>
                <label htmlFor="confirm-password-input" className="block text-sm font-medium text-lp-text mb-1.5">
                  {t("ui.confirmPassword")}</label>
                <div className="relative">
                  <input
                    id="confirm-password-input"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    className={`w-full h-11 [@media(max-height:720px)]:h-10 bg-lp-canvas text-lp-text text-base border rounded-lg ps-3.5 pe-10 focus:outline-none focus:border-lp-primary focus:ring-2 focus:ring-lp-primary/50 transition-all placeholder:text-lp-muted ${fieldErrors.confirmPassword ? 'border-lp-warn' : 'border-lp-border-strong'}`}
                    placeholder={t("ui.repeatYourPassword")}
                    aria-invalid={!!fieldErrors.confirmPassword}
                    aria-describedby={fieldErrors.confirmPassword ? "confirm-password-error" : undefined}
                  />
                </div>
                {fieldErrors.confirmPassword && (
                  <p id="confirm-password-error" className="mt-1.5 text-sm text-lp-warn flex items-center gap-1.5">
                    <AlertCircle size={14} /> {t(fieldErrors.confirmPassword)}
                  </p>
                )}
                {!fieldErrors.confirmPassword && confirmPassword.length > 0 && confirmPassword === password && (
                  <p className="mt-1.5 text-sm text-lp-success flex items-center gap-1.5" aria-live="polite">
                    <Check size={14} /> {" " + t("ui.passwordsMatch")}</p>
                )}
              </div>
            )}
          </div>

          <div className="sticky bottom-0 bg-lp-surface border-t border-lp-border pt-4 pb-6 sm:pb-8 [@media(max-height:720px)]:pb-5 -mx-6 px-6 sm:-mx-8 sm:px-8 [@media(max-height:720px)]:-mx-5 [@media(max-height:720px)]:px-5 mt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 bg-lp-primary text-lp-on-primary hover:bg-lp-primary-hover font-semibold rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-lp-primary focus-visible:outline-offset-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading 
                ? (isLogin ? t("ui.signingIn") : t("ui.creatingAccount"))
                : (isLogin ? t("ui.signIn") : t("ui.createAccount"))}
            </button>

            <div className="mt-6 text-center text-sm">
              <span className="text-lp-muted">
                {isLogin ? t("ui.newHere") : t("ui.alreadyHaveAnAccount")}
              </span>
              <a
                href={isLogin ? "/register" : "/login"}
                onClick={toggleMode}
                className="text-lp-primary font-medium hover:underline focus-visible:outline-2 focus-visible:outline-lp-primary rounded px-1"
              >
                {isLogin ? t("ui.createAnAccount") : t("ui.signIn")}
              </a>
            </div>
          </div>
        </form>
      </div>
    </dialog>
  );
}
