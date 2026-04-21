'use client';

import { useEffect, useRef } from 'react';
import { useAuthStore } from '@/store/authStore';

/**
 * پس از بارگذاری کلاینت، نقش و سطح KYC را از GET /profile به‌روز می‌کند
 * (نشست‌های ذخیره‌شدهٔ قدیمی بدون فیلد role، و تغییر نقش در سرور).
 */
export default function SessionSync() {
  const token = useAuthStore((s) => s.token);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const syncSession = useAuthStore((s) => s.syncSession);
  const ran = useRef(false);

  useEffect(() => {
    if (!isAuthenticated || !token) {
      ran.current = false;
      return;
    }
    if (ran.current) return;
    ran.current = true;
    void syncSession();
  }, [isAuthenticated, token, syncSession]);

  return null;
}
