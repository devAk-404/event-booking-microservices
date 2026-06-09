import { zodResolver } from '@hookform/resolvers/zod';
import { LogIn } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { LoadingButton } from '../../components/common/LoadingButton';
import { TextField } from '../../components/forms/TextField';
import { useAuth } from '../../context/AuthContext';

import type { Role } from '../../types';

const roleRoutes: Record<Role, string[]> = {
  CUSTOMER: ['/events', '/bookings'],

  ORG_ADMIN: ['/', '/events', '/bookings', '/users'],

  SUPER_ADMIN: [
    '/',
    '/events',
    '/audit',
    '/organizations',
    '/admin-bookings',
    '/notifications',
  ],
};

function canAccessRoute(role: Role, path: string) {
  return roleRoutes[role].some(
    (route) => path === route || path.startsWith(`${route}/`)
  );
}

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

type FormValues = z.infer<typeof schema>;

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    const loggedInUser = await login(values);

    sessionStorage.removeItem('isLoggingOut');

    const redirectPath = sessionStorage.getItem('redirectPath');

    sessionStorage.removeItem('redirectPath');

    if (redirectPath && canAccessRoute(loggedInUser.role, redirectPath)) {
      navigate(redirectPath, {
        replace: true,
      });

      return;
    }

    navigate(loggedInUser.role === 'CUSTOMER' ? '/events' : '/', {
      replace: true,
    });
  });

  return (
    <AuthFrame
      title="Welcome back"
      subtitle="Sign in to manage events, seats, bookings, and operations."
    >
      <form className="space-y-4" onSubmit={onSubmit}>
        <TextField
          label="Email"
          type="email"
          {...form.register('email')}
          error={form.formState.errors.email?.message}
        />
        <TextField
          label="Password"
          type="password"
          {...form.register('password')}
          error={form.formState.errors.password?.message}
        />
        <LoadingButton
          className="w-full"
          type="submit"
          isLoading={form.formState.isSubmitting}
          loadingText="Signing in..."
          icon={<LogIn className="size-4" />}
        >
          Sign in
        </LoadingButton>
      </form>
      <p className="mt-5 text-center text-sm text-slate-500">
        New organization?{' '}
        <Link className="font-semibold text-blue-600" to="/register">
          Create an account
        </Link>
      </p>
    </AuthFrame>
  );
}

export function AuthFrame({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen bg-slate-950 lg:grid-cols-[1.1fr_0.9fr]">
      <section className="hidden bg-[radial-gradient(circle_at_20%_20%,#2563eb_0,#0f172a_36%,#020617_100%)] p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="flex items-center gap-3">
          <div className="grid size-11 place-items-center rounded-lg bg-white text-sm font-black text-blue-700">
            EB
          </div>
          <span className="text-lg font-bold">EventBook Platform</span>
        </div>
        <div className="max-w-xl">
          <p className="text-sm font-semibold uppercase tracking-normal text-blue-200">
            Microservices-ready operations
          </p>
          <h1 className="mt-4 text-5xl font-bold tracking-normal">
            Control event inventory, booking state, and customer updates in one
            console.
          </h1>
        </div>
      </section>
      <section className="flex items-center justify-center bg-slate-50 p-6 dark:bg-slate-950">
        <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-8 shadow-xl dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-2xl font-bold text-slate-950 dark:text-white">
            {title}
          </h2>
          <p className="mb-6 mt-2 text-sm text-slate-500 dark:text-slate-400">
            {subtitle}
          </p>
          {children}
        </div>
      </section>
    </div>
  );
}
