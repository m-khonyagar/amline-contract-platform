import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthUser, apiResponse, apiError } from '@/lib/auth';

export async function GET(req: NextRequest) {
    try {
        const user = await getAuthUser(req);
        if (!user) return apiError('E5001', 'احراز هویت الزامی است', 401);
        const { searchParams } = new URL(req.url);
        const page = Math.max(1, parseInt(searchParams.get('page') ?? '1'));
        const pageSize = Math.min(100, parseInt(searchParams.get('page_size') ?? '20'));
        const status = searchParams.get('status');
        const contractType = searchParams.get('contract_type');
        const all = searchParams.get('all') === 'true';
        if (all && user.role !== 'ADMIN') return apiError('E7005', 'دسترسی ادمین لازم است', 403);

        const where = {
            ...(!all && { createdBy: user.id }),
            ...(status && { status }),
            ...(contractType && { contractType }),
        };
        const [items, total] = await Promise.all([
            prisma.contract.findMany({
                where, orderBy: { createdAt: 'desc' }, skip: (page - 1) * pageSize, take: pageSize,
                select: { id: true, contractType: true, contractSubtype: true, status: true, title: true, createdAt: true, currentVersion: true, trackingCode: true },
            }),
            prisma.contract.count({ where }),
        ]);
        return apiResponse({ items, total, page, page_size: pageSize });
    } catch (e) {
        console.error(e);
        return apiError('E_INTERNAL', 'خطای داخلی سرور', 500);
    }
}

export async function POST(req: NextRequest) {
    try {
        const user = await getAuthUser(req);
        if (!user) return apiError('E5001', 'احراز هویت الزامی است', 401);
        const { contract_type, contract_subtype, title, requires_tracking = false } = await req.json();
        if (!contract_type) return apiError('E2001', 'نوع قرارداد الزامی است', 400);
        const contract = await prisma.contract.create({
            data: { contractType: contract_type, contractSubtype: contract_subtype, title: title, status: 'DRAFT', createdBy: user.id, requiresTrackingCheck: requires_tracking },
        });
        
        // Initial version with integrity tracking
        await prisma.contractVersion.create({ 
            data: { 
                contractId: contract.id, 
                version: 1, 
                isLocked: false,
            } 
        });

        await prisma.auditLog.create({
            data: { 
                contractId: contract.id, 
                userId: user.id, 
                action: 'CONTRACT_CREATED', 
                newState: 'DRAFT', 
                ip: req.headers.get('x-forwarded-for') ?? req.headers.get('remote-addr') ?? undefined,
                userAgent: req.headers.get('user-agent') ?? undefined
            },
        });
        return apiResponse({ contract_id: contract.id, status: contract.status, created_at: contract.createdAt }, 201);
    } catch (e) {
        console.error(e);
        return apiError('E_INTERNAL', 'خطای داخلی سرور', 500);
    }
}
