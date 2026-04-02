import { Suspense } from 'react';
import LoginClient from '@/components/LoginClient';
import TerminalSkeleton from '@/components/TerminalSkeleton';

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen px-4 py-8">
          <div className="mx-auto max-w-md">
            <TerminalSkeleton rows={8} />
          </div>
        </main>
      }
    >
      <LoginClient />
    </Suspense>
  );
}
