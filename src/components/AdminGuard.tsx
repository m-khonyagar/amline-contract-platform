'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import Icon from '@/components/ui/Icon';

type Gate = 'hydrating' | 'checking' | 'ok';

/**
 * محافظت مسیرهای `/admin/*`: پس از بارگذاری persist، نشست را با سرور همگام می‌کند
 * و فقط نقش ADMIN را عبور می‌دهد. API همچنان مرجع نهایی مجوز است.
 */
export default function AdminGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [gate, setGate] = useState<Gate>('hydrating');

  useEffect(() => {
    const persist = useAuthStore.persist;
    if (!persist) {
      setGate('checking');
      return;
    }
    if (persist.hasHydrated()) {
      setGate('checking');
      return;
    }
    const unsub = persist.onFinishHydration(() => setGate('checking'));
    return unsub;
  }, []);

  useEffect(() => {
    if (gate !== 'checking') return;

    let cancelled = false;

    (async () => {
      const { token, isAuthenticated, syncSession } = useAuthStore.getState();
      if (!token || !isAuthenticated) {
        if (!cancelled) router.replace('/auth/login?redirect=/admin/contracts');
        return;
      }

      await syncSession();
      if (cancelled) return;

      const role = useAuthStore.getState().user?.role;
      if (role !== 'ADMIN') {
        router.replace('/contracts');
        return;
      }

      if (!cancelled) setGate('ok');
    })();

    return () => {
      cancelled = true;
    };
  }, [gate, router]);

  if (gate !== 'ok') {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 py-20">
        <Icon name="loading" size={40} className="animate-spin text-primary" />
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">در حال بررسی دسترسی…</p>
      </div>
    );
  }

  return <>{children}</>;
}
