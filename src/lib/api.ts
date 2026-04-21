/**
 * API client - handles auth headers and error parsing
 *
 * وقتی `NEXT_PUBLIC_API_URL` تنظیم شود، درخواست‌ها به همان بک‌اند می‌روند (مثلاً api.amline.ir).
 * در غیر این صورت از مسیر نسبی `/api` روی همین Next.js استفاده می‌شود.
 */

function normalizeApiBase(raw: string): string {
    const base = raw.replace(/\/$/, '');
    if (!base.startsWith('http')) return base;
    try {
        const u = new URL(base);
        if (u.pathname === '' || u.pathname === '/') {
            return `${base.replace(/\/$/, '')}/api`;
        }
        return base;
    } catch {
        return base;
    }
}

/** ریشهٔ API: `/api` یا پیشوند کامل، مثلاً `https://api.amline.ir/api` */
export function getApiBase(): string {
    const env =
        typeof process !== 'undefined' && process.env.NEXT_PUBLIC_API_URL
            ? process.env.NEXT_PUBLIC_API_URL.trim()
            : '';
    if (!env) return '/api';
    return normalizeApiBase(env);
}

/**
 * مسیر کامل بعد از ریشهٔ API: `/auth/otp` یا `/contracts/x/preview?download=true`
 */
export function resolveApiPath(path: string): string {
    const p = path.startsWith('/') ? path : `/${path}`;
    return `${getApiBase()}${p}`;
}

function getToken(): string | null {
    if (typeof window === 'undefined') return null;
    try {
        const stored = localStorage.getItem('amline_auth');
        if (!stored) return null;
        const parsed = JSON.parse(stored);
        return parsed?.state?.token ?? null;
    } catch {
        return null;
    }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const token = getToken();
    const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(options.headers as Record<string, string>),
    };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const url = resolveApiPath(path);
    const res = await fetch(url, { ...options, headers });
    const text = await res.text();

    const safeJson = (): unknown => {
        if (!text) return undefined;
        try {
            return JSON.parse(text) as unknown;
        } catch {
            return undefined;
        }
    };

    if (!res.ok) {
        const parsed = safeJson() as { error?: { message?: string; code?: string } } | undefined;
        const message =
            parsed && typeof parsed === 'object' && parsed.error?.message
                ? parsed.error.message
                : (text.slice(0, 280).trim() || 'خطای سرور');
        const code = parsed?.error?.code;
        throw new ApiError(message, res.status, code);
    }

    if (res.status === 204) return undefined as T;

    const body = safeJson();
    if (body === undefined && text) {
        throw new ApiError('پاسخ نامعتبر از سرور', res.status);
    }
    return body as T;
}

export class ApiError extends Error {
    constructor(message: string, public status: number, public code?: string) {
        super(message);
        this.name = 'ApiError';
    }
}

export const authApi = {
    sendOtp: (mobile: string) =>
        request('/auth/otp', { method: 'POST', body: JSON.stringify({ mobile }) }),
    verifyOtp: (mobile: string, code: string) =>
        request<{ token: string; userId: string; mobile: string; kycLevel: number; role: string }>(
            '/auth/verify', { method: 'POST', body: JSON.stringify({ mobile, code }) }
        ),
};

export const contractsApi = {
    list: (params?: { page?: number; page_size?: number; status?: string; contract_type?: string }) => {
        const qs = new URLSearchParams();
        if (params?.page) qs.set('page', String(params.page));
        if (params?.page_size) qs.set('page_size', String(params.page_size));
        if (params?.status) qs.set('status', params.status);
        if (params?.contract_type) qs.set('contract_type', params.contract_type);
        return request<{ items: ContractSummary[]; total: number; page: number; page_size: number }>(`/contracts?${qs}`);
    },
    get: (id: string) => request<ContractDetail>(`/contracts/${id}`),
    create: (data: { contract_type: string; contract_subtype?: string; title?: string }) =>
        request<{ contract_id: string; status: string; created_at: string }>(
            '/contracts', { method: 'POST', body: JSON.stringify(data) }
        ),
    delete: (id: string) => request<void>(`/contracts/${id}`, { method: 'DELETE' }),
    saveStep: (id: string, step: number, data: unknown) =>
        request(`/contracts/${id}/steps/${step}`, { method: 'PATCH', body: JSON.stringify({ data }) }),
    updateStatus: (id: string, status: string, trigger?: string) =>
        request(`/contracts/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status, trigger }) }),
    invite: (id: string, mobile: string) =>
        request(`/contracts/${id}/invite`, { method: 'POST', body: JSON.stringify({ mobile }) }),
    requestSignOtp: (id: string, memberId: string) =>
        request<{ otp_session_id: string; code?: string }>(
            `/contracts/${id}/sign/request`, { method: 'POST', body: JSON.stringify({ member_id: memberId }) }
        ),
    confirmSign: (id: string, otpCode: string, sessionId?: string) =>
        request<{ signed: boolean; contract_status: string }>(
            `/contracts/${id}/sign/confirm`, { method: 'POST', body: JSON.stringify({ otp_code: otpCode, otp_session_id: sessionId }) }
        ),
    payCommission: (id: string) =>
        request<{ session_id: string; gateway_url: string; amount: number }>(
            `/contracts/${id}/commission/pay`, { method: 'POST' }
        ),
    requestTracking: (id: string) =>
        request(`/contracts/${id}/tracking/request`, { method: 'POST', body: JSON.stringify({ service_type: 'STANDARD' }) }),
    listV2: (params?: { page?: number; page_size?: number; status?: string; contract_type?: string; all?: boolean }) => {
        const qs = new URLSearchParams();
        if (params?.page) qs.set('page', String(params.page));
        if (params?.page_size) qs.set('page_size', String(params.page_size));
        if (params?.status) qs.set('status', params.status);
        if (params?.contract_type) qs.set('contract_type', params.contract_type);
        if (params?.all) qs.set('all', 'true');
        return request(`/contracts/list?${qs.toString()}`);
    },
    start: (data: { contract_type: string; contract_subtype?: string; title?: string; parties?: unknown[] }) =>
        request<{ contract_id: string; status: string }>('/contracts/start', { method: 'POST', body: JSON.stringify(data) }),
    updateParty: (contractId: string, partyId: string, data: Record<string, unknown>) =>
        request(`/contracts/${contractId}/party/${partyId}`, { method: 'PATCH', body: JSON.stringify(data) }),
    deleteParty: (contractId: string, partyId: string) =>
        request<void>(`/contracts/${contractId}/party/${partyId}`, { method: 'DELETE' }),
    addLandlord: (contractId: string, data: Record<string, unknown>) =>
        request(`/contracts/${contractId}/party/landlord`, { method: 'POST', body: JSON.stringify(data) }),
    setLandlord: (contractId: string) =>
        request(`/contracts/${contractId}/party/landlord/set`, { method: 'POST' }),
    addTenant: (contractId: string, data: Record<string, unknown>) =>
        request(`/contracts/${contractId}/party/tenant`, { method: 'POST', body: JSON.stringify(data) }),
    setTenant: (contractId: string) =>
        request(`/contracts/${contractId}/party/tenant/set`, { method: 'POST' }),
    setHomeInfo: (contractId: string, data: Record<string, unknown>) =>
        request(`/contracts/${contractId}/home-info`, { method: 'POST', body: JSON.stringify(data) }),
    setDating: (contractId: string, data: Record<string, unknown>) =>
        request(`/contracts/${contractId}/dating`, { method: 'POST', body: JSON.stringify(data) }),
    setMortgage: (contractId: string, data: Record<string, unknown>) =>
        request(`/contracts/${contractId}/mortgage`, { method: 'POST', body: JSON.stringify(data) }),
    setRenting: (contractId: string, data: Record<string, unknown>) =>
        request(`/contracts/${contractId}/renting`, { method: 'POST', body: JSON.stringify(data) }),
    sign: (contractId: string, data: Record<string, unknown>) =>
        request(`/contracts/${contractId}/sign`, { method: 'POST', body: JSON.stringify(data) }),
    verifySign: (contractId: string, data: Record<string, unknown>) =>
        request(`/contracts/${contractId}/sign/verify`, { method: 'POST', body: JSON.stringify(data) }),
    setSigned: (contractId: string) =>
        request(`/contracts/${contractId}/sign/set`, { method: 'POST' }),
    addWitness: (contractId: string) =>
        request(`/contracts/${contractId}/add-witness`, { method: 'POST' }),
    sendWitnessOtp: (contractId: string, data: Record<string, unknown>) =>
        request(`/contracts/${contractId}/witness/send-otp`, { method: 'POST', body: JSON.stringify(data) }),
    verifyWitness: (contractId: string, data: Record<string, unknown>) =>
        request(`/contracts/${contractId}/witness/verify`, { method: 'POST', body: JSON.stringify(data) }),
};

export const commissionApi = {
    calculate: (contractType: string, amount: number, currency = 'TOMAN') =>
        request('/commission/calculate', { method: 'POST', body: JSON.stringify({ contract_type: contractType, amount, currency }) }),
};

export const leadsApi = {
    create: (data: { name?: string; mobile: string; inquiry_type: string; province?: string; city?: string; budget_range?: string; description?: string }) =>
        request('/leads', { method: 'POST', body: JSON.stringify(data) }),
    list: () => request('/leads'),
};

export const supportApi = {
    createTicket: (data: { subject: string; category: string; priority?: string; description?: string }) =>
        request('/support/tickets', { method: 'POST', body: JSON.stringify(data) }),
    listTickets: () => request('/support/tickets'),
};

export interface UserProfilePayload {
    firstName: string;
    lastName: string;
    fatherName?: string;
    birthDate?: string;
    mobile: string;
    nationalId: string;
    email: string;
    alternateMobile?: string;
    address?: string;
    postalCode?: string;
    province?: string;
    city?: string;
    competencyStatus?: string;
    shahkarVerified?: boolean;
    bankAccountName?: string;
    bankName?: string;
    cardNumber?: string;
    iban?: string;
    kycLevel: number;
    /** نقش کاربر در سامانه؛ در GET همیشه ارسال می‌شود */
    role?: string;
}

export interface UserBankingPayload {
    accountHolder: string;
    bankName: string;
    cardNumber: string;
    iban: string;
}

export const profileApi = {
    get: () => request<UserProfilePayload>('/profile'),
    update: (data: Partial<UserProfilePayload>) =>
        request<UserProfilePayload>('/profile', { method: 'PATCH', body: JSON.stringify(data) }),
    getBanking: () => request<UserBankingPayload>('/profile/banking'),
    updateBanking: (data: Partial<UserBankingPayload>) =>
        request<UserBankingPayload>('/profile/banking', { method: 'PATCH', body: JSON.stringify(data) }),
};

export interface ContractSummary {
    id: string;
    contractType: string;
    contractSubtype?: string;
    status: string;
    title?: string;
    createdAt: string;
    currentVersion: number;
    trackingCode?: string;
}

export interface ContractDetail extends ContractSummary {
    parties: unknown[];
    property?: unknown;
    financial?: unknown;
    signatures: unknown[];
}
