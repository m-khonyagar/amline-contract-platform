import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthUser, apiResponse, apiError } from '@/lib/auth';

export async function POST(req: NextRequest, { params }: { params: Promise<{ contractId: string }> }) {
    try {
        const user = await getAuthUser(req);
        if (!user) return apiError('E5001', 'احراز هویت الزامی است', 401);
        const { contractId } = await params;
        const { service_type = 'STANDARD' } = await req.json();
        const contract = await prisma.contract.findUnique({ where: { id: contractId }, select: { id: true, createdBy: true, status: true } });
        if (!contract) return apiError('E8001', 'قرارداد یافت نشد', 404);
        if (contract.createdBy !== user.id) return apiError('E7005', 'دسترسی ممنوع است', 403);
        if (contract.status !== 'AWAITING_TRACKING') return apiError('E7001', 'قرارداد در وضعیت مناسب برای رهگیری نیست', 409);
        const existing = await prisma.trackingCodeRequest.findUnique({ where: { contractId } });
        if (existing?.status === 'SUCCESS') return apiResponse({ tracking_code: existing.code, status: 'SUCCESS' });
        const trackingCode = `TRK-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
        if (existing) await prisma.trackingCodeRequest.update({ where: { contractId }, data: { status: 'SUCCESS', code: trackingCode, retryCount: { increment: 1 } } });
        else await prisma.trackingCodeRequest.create({ data: { contractId, serviceType: service_type, status: 'SUCCESS', code: trackingCode } });
        await prisma.contract.update({ where: { id: contractId }, data: { status: 'ACTIVE', trackingCode } });
        await prisma.auditLog.create({ data: { contractId, userId: user.id, action: 'TRACKING_CODE_ISSUED', newState: 'ACTIVE', ip: req.headers.get('x-forwarded-for') ?? undefined } });
        return apiResponse({ tracking_code: trackingCode, status: 'SUCCESS', contract_status: 'ACTIVE' });
    } catch (e) {
        console.error(e);
        return apiError('E_INTERNAL', 'خطای داخلی سرور', 500);
    }
}
