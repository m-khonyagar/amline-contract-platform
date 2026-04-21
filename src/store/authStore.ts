'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authApi, ApiError, profileApi } from '@/lib/api';

export type UserRole = string;

export interface AuthUser {
    id: string;
    mobile: string;
    kycLevel: number;
    role: UserRole;
}

interface AuthState {
    token: string | null;
    userId: string | null;
    mobile: string | null;
    user: AuthUser | null;
    kycLevel: number;
    isAuthenticated: boolean;
    loading: boolean;
    error: string | null;
    setAuth: (token: string, userId: string, mobile: string, kycLevel: number, role?: UserRole) => void;
    clearAuth: () => void;
    clearLoginError: () => void;
    login: (mobile: string, otp: string) => Promise<void>;
    logout: () => void;
    /** همگام‌سازی kyc و نقش از GET /profile — برای نشست‌های قدیمی و به‌روزرسانی نقش */
    syncSession: () => Promise<void>;
}

const DEFAULT_ROLE = 'CLIENT';

export const useAuthStore = create<AuthState>()(
    persist(
        (set, get) => ({
            token: null,
            userId: null,
            mobile: null,
            user: null,
            kycLevel: 0,
            isAuthenticated: false,
            loading: false,
            error: null,
            setAuth: (token, userId, mobile, kycLevel, role = DEFAULT_ROLE) =>
                set({
                    token,
                    userId,
                    mobile,
                    user: { id: userId, mobile, kycLevel, role },
                    kycLevel,
                    isAuthenticated: true,
                    error: null,
                }),
            clearAuth: () =>
                set({
                    token: null,
                    userId: null,
                    mobile: null,
                    user: null,
                    kycLevel: 0,
                    isAuthenticated: false,
                    loading: false,
                    error: null,
                }),
            clearLoginError: () => set({ error: null }),
            login: async (mobile, otp) => {
                set({ loading: true, error: null });
                try {
                    const response = await authApi.verifyOtp(mobile, otp);
                    const role = response.role ?? DEFAULT_ROLE;
                    set({
                        token: response.token,
                        userId: response.userId,
                        mobile: response.mobile,
                        user: { id: response.userId, mobile: response.mobile, kycLevel: response.kycLevel, role },
                        kycLevel: response.kycLevel,
                        isAuthenticated: true,
                        loading: false,
                        error: null,
                    });
                } catch (error) {
                    const message = error instanceof ApiError ? error.message : 'ورود ناموفق بود';
                    set({ loading: false, error: message });
                    throw error;
                }
            },
            logout: () =>
                set({
                    token: null,
                    userId: null,
                    mobile: null,
                    user: null,
                    kycLevel: 0,
                    isAuthenticated: false,
                    loading: false,
                    error: null,
                }),
            syncSession: async () => {
                const { token, isAuthenticated, user, userId, mobile } = get();
                if (!token || !isAuthenticated || !user) return;
                try {
                    const p = await profileApi.get();
                    const role = p.role ?? user.role ?? DEFAULT_ROLE;
                    set({
                        kycLevel: p.kycLevel,
                        user: {
                            id: user.id || userId || '',
                            mobile: p.mobile || mobile || user.mobile,
                            kycLevel: p.kycLevel,
                            role,
                        },
                    });
                } catch {
                    /* 401: خروج در مسیرهای دیگر */
                }
            },
        }),
        { name: 'amline_auth' }
    )
);

export function selectIsAdmin(state: AuthState): boolean {
    return state.user?.role === 'ADMIN';
}
