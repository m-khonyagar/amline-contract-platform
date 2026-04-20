import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthUser, apiResponse, apiError } from '@/lib/auth';

export async function GET(req: NextRequest, { params }: { params: Promise<{ contractId: string }> }) {
    try {
        const user = await getAuthUser(req);
        if (!user) return apiError('E5001', 'احراز هویت الزامی است', 401);
        const { contractId } = await params;
        const contract = await prisma.contract.findUnique({
            where: { id: contractId },
            include: { parties: { include: { members: true } }, property: true, propertyDocument: true, financial: true, signatures: true, commissions: true, trackingRequest: true },
        });
        if (!contract) return apiError('E8001', 'قرارداد یافت نشد', 404);
        if (contract.createdBy !== user.id) return apiError('E7005', 'دسترسی ممنوع است', 403);
        return apiResponse(contract);
    } catch (e) {
        console.error(e);
        return apiError('E_INTERNAL', 'خطای داخلی سرور', 500);
    }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ contractId: string }> }) {
    try {
        const user = await getAuthUser(req);
        if (!user) return apiError('E5001', 'احراز هویت الزامی است', 401);
        const { contractId } = await params;
        const contract = await prisma.contract.findUnique({ where: { id: contractId }, select: { id: true, createdBy: true, status: true } });
        if (!contract) return apiError('E8001', 'قرارداد یافت نشد', 404);
        if (contract.createdBy !== user.id) return apiError('E7005', 'دسترسی ممنوع است', 403);
        if (contract.status !== 'DRAFT') return apiError('E7001', 'فقط قراردادهای پیش‌نویس قابل حذف هستند', 409);
        await prisma.contract.delete({ where: { id: contractId } });
        return new Response(null, { status: 204 });
    } catch (e) {
        console.error(e);
        return apiError('E_INTERNAL', 'خطای داخلی سرور', 500);
    }
}
