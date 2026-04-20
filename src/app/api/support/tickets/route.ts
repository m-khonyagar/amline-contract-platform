import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthUser, apiResponse, apiError } from '@/lib/auth';

export async function POST(req: NextRequest) {
    try {
        const user = await getAuthUser(req);
        if (!user) return apiError('E5001', 'احراز هویت الزامی است', 401);
        const { subject, category, priority = 'MEDIUM', description } = await req.json();
        if (!subject) return apiError('E_INVALID', 'موضوع الزامی است', 400);
        if (!category) return apiError('E_INVALID', 'دسته‌بندی الزامی است', 400);
        const ticket = await prisma.supportTicket.create({ data: { userId: user.id, subject, category, priority, status: 'OPEN' } });
        return apiResponse({ ticket_id: ticket.id, status: ticket.status }, 201);
    } catch (e) {
        console.error(e);
        return apiError('E_INTERNAL', 'خطای داخلی سرور', 500);
    }
}

export async function GET(req: NextRequest) {
    try {
        const user = await getAuthUser(req);
        if (!user) return apiError('E5001', 'احراز هویت الزامی است', 401);
        const tickets = await prisma.supportTicket.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' } });
        return apiResponse({ items: tickets, total: tickets.length });
    } catch (e) {
        console.error(e);
        return apiError('E_INTERNAL', 'خطای داخلی سرور', 500);
    }
}
