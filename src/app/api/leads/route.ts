import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthUser, apiResponse, apiError } from '@/lib/auth';
import { validateMobile } from '@/lib/validation';

export async function POST(req: NextRequest) {
    try {
        const { name, mobile, inquiry_type, province, city, budget_range, description } = await req.json();
        const v = validateMobile(mobile);
        if (!v.valid) return apiError('E1002', v.error!, 400);
        if (!inquiry_type) return apiError('E_INVALID', 'نوع نیاز الزامی است', 400);

        const user = await getAuthUser(req);
        const lead = await prisma.lead.create({
            data: { userId: user?.id, name, mobile, inquiryType: inquiry_type, province, city, budgetRange: budget_range, description, status: 'NEW' },
        });
        return apiResponse({ lead_id: lead.id, status: lead.status }, 201);
    } catch (e) {
        console.error(e);
        return apiError('E_INTERNAL', 'خطای داخلی سرور', 500);
    }
}

export async function GET(req: NextRequest) {
    try {
        const user = await getAuthUser(req);
        if (!user) return apiError('E5001', 'احراز هویت الزامی است', 401);
        const { searchParams } = new URL(req.url);
        const page = Math.max(1, parseInt(searchParams.get('page') ?? '1'));
        const pageSize = Math.min(100, parseInt(searchParams.get('page_size') ?? '20'));
        const [items, total] = await Promise.all([
            prisma.lead.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' }, skip: (page - 1) * pageSize, take: pageSize }),
            prisma.lead.count({ where: { userId: user.id } }),
        ]);
        return apiResponse({ items, total, page, page_size: pageSize });
    } catch (e) {
        console.error(e);
        return apiError('E_INTERNAL', 'خطای داخلی سرور', 500);
    }
}
