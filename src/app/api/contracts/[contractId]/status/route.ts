import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthUser, apiResponse, apiError } from '@/lib/auth';
import { canTransition } from '@/services/stateMachine';
import type { ContractStatus } from '@/types/contract';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ contractId: string }> }) {
    try {
        const user = await getAuthUser(req);
        if (!user) return apiError('E5001', 'احراز هویت الزامی است', 401);
        const { contractId } = await params;
        const { status: newStatus, trigger } = await req.json();
        const contract = await prisma.contract.findUnique({ where: { id: contractId }, select: { id: true, createdBy: true, status: true } });
        if (!contract) return apiError('E8001', 'قرارداد یافت نشد', 404);
        if (contract.createdBy !== user.id) return apiError('E7005', 'دسترسی ممنوع است', 403);
        if (!canTransition(contract.status as ContractStatus, newStatus as ContractStatus)) {
            return apiError('E7003', `انتقال از ${contract.status} به ${newStatus} مجاز نیست`, 400);
        }
        await prisma.contract.update({ where: { id: contractId }, data: { status: newStatus } });
        await prisma.auditLog.create({
            data: { contractId, userId: user.id, action: trigger ?? 'STATUS_CHANGED', oldState: contract.status, newState: newStatus, ip: req.headers.get('x-forwarded-for') ?? undefined },
        });
        return apiResponse({ status: newStatus, updated_at: new Date().toISOString() });
    } catch (e) {
        console.error(e);
        return apiError('E_INTERNAL', 'خطای داخلی سرور', 500);
    }
}
