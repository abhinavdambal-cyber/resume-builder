import { useEffect, useId, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { MailCheck } from 'lucide-react';
import { useAuth } from '../app/AuthContext';
import { BrandHeader } from '../components/BrandHeader';
import { StatusBanner } from '../components/StatusBanner';
import { supabase } from '../lib/supabase';

const authSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Email is required')
    .email('Enter a valid email address'),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters'),
});

type AuthFormValues = z.infer<typeof authSchema>;

interface AuthPageProps {
  mode: 'login' | 'register';
}

function getSafeRedirectPath(state: unknown): string {
  if (
    state &&
    typeof state === 'object' &&
    'from' in state &&
    typeof (state as { from?: unknown }).from === 'string'
  ) {
    const candidate = (state as { from: string }).from;
    if (candidate.startsWith('/') && !candidate.startsWith('//')) {
      return candidate;
    }
  }
  return '/resumes';
}

function formatAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'Incorrect email or password.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Please confirm your email address using the link sent to your inbox before logging in.';
  }
  if (lower.includes('user already registered')) {
    return 'An account with this email already exists. Try logging in instead.';
  }
  return message;
}

export function AuthPage({ mode }: AuthPageProps) {
  const { user, isInitializing, isConfigured, authNotice, clearAuthNotice } =
    useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmationEmail, setConfirmationEmail] = useState<string | null>(
    null,
  );

  const emailId = useId();
  const passwordId = useId();
  const isRegister = mode === 'register';
  const redirectTarget = getSafeRedirectPath(location.state);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AuthFormValues>({
    resolver: zodResolver(authSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  useEffect(() => {
    setSubmitError(null);
    setConfirmationEmail(null);
    reset({ email: '', password: '' });
  }, [mode, reset]);

  if (!isInitializing && user) {
    return <Navigate to={redirectTarget} replace />;
  }

  const onSubmit = async (values: AuthFormValues) => {
    setSubmitError(null);
    clearAuthNotice();

    if (!supabase || !isConfigured) {
      setSubmitError(
        'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to .env.local.',
      );
      return;
    }

    if (isRegister) {
      const { data, error } = await supabase.auth.signUp({
        email: values.email,
        password: values.password,
        options: {
          emailRedirectTo: `${window.location.origin}/resumes`,
        },
      });

      if (error) {
        setSubmitError(formatAuthError(error.message));
        return;
      }

      if (
        data.user &&
        Array.isArray(data.user.identities) &&
        data.user.identities.length === 0
      ) {
        setSubmitError(
          'An account with this email may already exist. Try logging in or check your inbox for an existing confirmation link.',
        );
        return;
      }

      if (data.session) {
        navigate(redirectTarget, { replace: true });
        return;
      }

      setConfirmationEmail(values.email);
      return;
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: values.email,
      password: values.password,
    });

    if (error) {
      setSubmitError(formatAuthError(error.message));
      return;
    }

    if (data.session) {
      navigate(redirectTarget, { replace: true });
    }
  };

  return (
    <div className="min-h-screen bg-warm-white text-aubergine">
      <BrandHeader />

      <main className="mx-auto max-w-md px-4 py-12 sm:px-6">
        <div className="rounded-xl border border-divider bg-paper p-6 shadow-sm sm:p-8">
          {isInitializing ? (
            <p role="status" className="py-8 text-center text-sm text-muted-ink">
              Checking your session…
            </p>
          ) : confirmationEmail ? (
            <div role="status" className="space-y-4">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-warm-white text-aubergine">
                <MailCheck aria-hidden="true" className="h-6 w-6" />
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-aubergine">
                Check your email
              </h1>
              <p className="text-sm leading-relaxed text-muted-ink">
                We sent a confirmation link to{' '}
                <span className="font-semibold text-aubergine">
                  {confirmationEmail}
                </span>
                . Open the link in that message to confirm your account and
                return to ResumeCraft.
              </p>
              <div className="flex flex-col gap-3 pt-2">
                <Link
                  to="/login"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-coral px-4 py-2.5 text-sm font-semibold text-aubergine hover:opacity-95"
                >
                  Continue to Log in
                </Link>
                <button
                  type="button"
                  onClick={() => setConfirmationEmail(null)}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-control-border bg-paper px-4 py-2.5 text-sm font-medium text-aubergine hover:bg-warm-white"
                >
                  Use a different email
                </button>
              </div>
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-bold tracking-tight text-aubergine">
                {isRegister ? 'Create your account' : 'Log in to ResumeCraft'}
              </h1>
              <p className="mt-2 text-sm text-muted-ink">
                {isRegister
                  ? 'Save private resume drafts and access them from any device.'
                  : 'Sign in with your email and password to manage your resumes.'}
              </p>

              {!isConfigured ? (
                <StatusBanner variant="warning" className="mt-5">
                  Supabase environment variables are not configured in{' '}
                  <code className="font-mono text-xs">.env.local</code> yet.
                </StatusBanner>
              ) : null}

              {authNotice ? (
                <StatusBanner variant="warning" className="mt-5">
                  {authNotice}
                </StatusBanner>
              ) : null}

              {submitError ? (
                <StatusBanner variant="error" className="mt-5">
                  {submitError}
                </StatusBanner>
              ) : null}

              <form
                onSubmit={handleSubmit(onSubmit)}
                noValidate
                className="mt-6 space-y-5"
              >
                <div>
                  <label
                    htmlFor={emailId}
                    className="block text-sm font-medium text-aubergine"
                  >
                    Email
                  </label>
                  <input
                    id={emailId}
                    type="email"
                    autoComplete="email"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={
                      errors.email ? `${emailId}-error` : undefined
                    }
                    {...register('email')}
                    className="mt-1.5 block min-h-[44px] w-full rounded-lg border border-control-border bg-paper px-3 py-2 text-base text-aubergine"
                  />
                  {errors.email ? (
                    <p
                      id={`${emailId}-error`}
                      role="alert"
                      className="mt-1.5 text-sm text-error"
                    >
                      {errors.email.message}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor={passwordId}
                    className="block text-sm font-medium text-aubergine"
                  >
                    Password
                  </label>
                  <input
                    id={passwordId}
                    type="password"
                    autoComplete={
                      isRegister ? 'new-password' : 'current-password'
                    }
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={
                      errors.password ? `${passwordId}-error` : undefined
                    }
                    {...register('password')}
                    className="mt-1.5 block min-h-[44px] w-full rounded-lg border border-control-border bg-paper px-3 py-2 text-base text-aubergine"
                  />
                  {errors.password ? (
                    <p
                      id={`${passwordId}-error`}
                      role="alert"
                      className="mt-1.5 text-sm text-error"
                    >
                      {errors.password.message}
                    </p>
                  ) : null}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex min-h-[44px] w-full items-center justify-center rounded-lg bg-coral px-4 py-2.5 text-base font-semibold text-aubergine hover:opacity-95 disabled:opacity-60"
                >
                  {isSubmitting
                    ? isRegister
                      ? 'Creating account…'
                      : 'Logging in…'
                    : isRegister
                      ? 'Create account'
                      : 'Log in'}
                </button>
              </form>

              <p className="mt-6 text-center text-sm text-muted-ink">
                {isRegister ? (
                  <>
                    Already have an account?{' '}
                    <Link
                      to="/login"
                      state={location.state}
                      className="font-semibold text-aubergine underline underline-offset-2"
                    >
                      Log in
                    </Link>
                  </>
                ) : (
                  <>
                    Need an account?{' '}
                    <Link
                      to="/register"
                      state={location.state}
                      className="font-semibold text-aubergine underline underline-offset-2"
                    >
                      Create an account
                    </Link>
                  </>
                )}
              </p>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
