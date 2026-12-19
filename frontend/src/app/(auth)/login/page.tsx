import { Suspense } from 'react';

import { LoginForm } from '@/features/auth/components/LoginForm';

export default function LoginPage() {
  return (
    <section>
      <div className="mb-6">
        <h2 className="text-xl font-semibold tracking-tight text-zinc-900">
          Welcome back
        </h2>
        <p className="mt-1 text-sm text-zinc-500">
          Sign in to your TeamDesk account to continue.
        </p>
      </div>

      <Suspense
        fallback={<div className="h-40 animate-pulse rounded-md bg-zinc-100" />}
      >
        <LoginForm />
      </Suspense>
    </section>
  );
}
