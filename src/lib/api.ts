/**
 * API client - handles auth headers and error parsing
 */

const BASE_URL = '/api';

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

    const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });

    if (!res.ok) {
        const error = await res.json().catch(() => ({ error: { message: 'خطای ناشناخته' } }));
        throw new ApiError(error?.error?.message ?? 'خطای سرور', res.status, error?.error?.code);
    }

    if (res.status === 204) return undefined as T;
    return res.json();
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
        request<{ token: string; userId: string; mobile: string; kycLevel: number }>(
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
