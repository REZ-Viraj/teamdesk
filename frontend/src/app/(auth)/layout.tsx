import type { ReactNode } from 'react';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-50 px-4 py-10">
      <div className="w-full max-w-[400px] rounded-xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
            TeamDesk
          </h1>
          <p className="mt-2 text-sm text-zinc-500">
            Manage your team and projects in one place.
          </p>
        </div>

        {children}
      </div>
    </main>
  );
}
