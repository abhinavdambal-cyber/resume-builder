import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '../app/AuthContext';
import { BrandHeader } from '../components/BrandHeader';
import { StatusBanner } from '../components/StatusBanner';

const authSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters'),
});

type AuthFormValues = z.infer<typeof authSchema>;

interface AuthPageProps {
  mode: 'login' | 'register';
}

export function AuthPage({ mode }: AuthPageProps) {
  const { isConfigured } = useAuth();
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const emailId = useId();
  const passwordId = useId();
  const isRegister = mode === 'register';

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AuthFormValues>({
    resolver: zodResolver(authSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = () => {
    setStatusMessage(
      isConfigured
        ? 'Phase 0 starter scaffold is ready. Connect Supabase Auth handlers in Phase 1.'
        : 'Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to .env.local before connecting Supabase Auth in Phase 1.',
    );
  };

  return (
    <div className="min-h-screen bg-warm-white text-aubergine">
      <BrandHeader />

      <main className="mx-auto max-w-md px-4 py-12 sm:px-6">
        <div className="rounded-xl border border-divider bg-paper p-6 shadow-sm sm:p-8">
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

          {statusMessage ? (
            <StatusBanner variant="info" className="mt-5">
              {statusMessage}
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
                aria-describedby={errors.email ? `${emailId}-error` : undefined}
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
                autoComplete={isRegister ? 'new-password' : 'current-password'}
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
              {isRegister ? 'Create account' : 'Log in'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-ink">
            {isRegister ? (
              <>
                Already have an account?{' '}
                <Link
                  to="/login"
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
                  className="font-semibold text-aubergine underline underline-offset-2"
                >
                  Create an account
                </Link>
              </>
            )}
          </p>
        </div>
      </main>
    </div>
  );
}
