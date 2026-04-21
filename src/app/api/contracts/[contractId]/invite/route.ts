import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthUser, apiResponse, apiError } from '@/lib/auth';
import { validateMobile } from '@/lib/validation';
import { notificationService } from '@/services/notification';

export async function POST(req: NextRequest, { params }: { params: Promise<{ contractId: string }> }) {
    try {
        const user = await getAuthUser(req);
        if (!user) return apiError('E5001', 'احراز هویت الزامی است', 401);
        const { contractId } = await params;
        const { mobile } = await req.json();
        const v = validateMobile(mobile);
        if (!v.valid) return apiError('E1002', v.error!, 400);
        const contract = await prisma.contract.findUnique({ 
            where: { id: contractId }, 
            include: { creator: { select: { identity: { select: { firstName: true, lastName: true } } } } } 
        });
        if (!contract) return apiError('E8001', 'قرارداد یافت نشد', 404);
        if (contract.createdBy !== user.id) return apiError('E7005', 'دسترسی ممنوع است', 403);
        if (contract.status !== 'DRAFT') return apiError('E7001', 'قرارداد باید در وضعیت پیش‌نویس باشد', 409);
        
        await prisma.contract.update({ where: { id: contractId }, data: { status: 'AWAITING_COUNTERPARTY' } });
        await prisma.auditLog.create({ data: { contractId, userId: user.id, action: 'INVITE_SENT', oldState: 'DRAFT', newState: 'AWAITING_COUNTERPARTY', ip: req.headers.get('x-forwarded-for') ?? undefined } });
        
        // Send actual invitation SMS
        const creatorName = contract.creator.identity ? `${contract.creator.identity.firstName} ${contract.creator.identity.lastName}` : 'مشاور شما';
        await notificationService.sendInvitation(mobile, contractId, creatorName);
        
        return apiResponse({ message: 'دعوت‌نامه ارسال شد', invited_mobile: mobile });
    } catch (e) {
        console.error(e);
        return apiError('E_INTERNAL', 'خطای داخلی سرور', 500);
    }
}
