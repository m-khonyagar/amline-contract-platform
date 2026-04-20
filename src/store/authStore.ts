'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AuthState {
    token: string | null;
    userId: string | null;
    mobile: string | null;
    kycLevel: number;
    isAuthenticated: boolean;
    setAuth: (token: string, userId: string, mobile: string, kycLevel: number) => void;
    clearAuth: () => void;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            token: null,
            userId: null,
            mobile: null,
            kycLevel: 0,
            isAuthenticated: false,
            setAuth: (token, userId, mobile, kycLevel) =>
                set({ token, userId, mobile, kycLevel, isAuthenticated: true }),
            clearAuth: () =>
                set({ token: null, userId: null, mobile: null, kycLevel: 0, isAuthenticated: false }),
        }),
        { name: 'amline_auth' }
    )
);
