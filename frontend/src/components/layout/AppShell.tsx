'use client';

import { Suspense, useState } from 'react';
import type { ReactNode } from 'react';
import Header from './Header';
import Sidebar from './Sidebar';
import MobileNav from './MobileNav';

interface AppShellProps {
  children: ReactNode;
}

export default function AppShell({ children }: AppShellProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 border-r bg-white lg:block">
        <Suspense fallback={null}>
          <Sidebar />
        </Suspense>
      </aside>

      <div className="min-w-0 lg:pl-60">
        <Header onMenuClick={() => setMobileNavOpen(true)} />

        <main className="mx-auto w-full max-w-[1200px] min-w-0 p-4 sm:p-6">
          {children}
        </main>
      </div>

      <Suspense fallback={null}>
        <MobileNav
          open={mobileNavOpen}
          onOpenChange={setMobileNavOpen}
        />
      </Suspense>
    </div>
  );
}