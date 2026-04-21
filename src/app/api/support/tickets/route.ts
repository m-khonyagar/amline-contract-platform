import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthUser, apiResponse, apiError } from '@/lib/auth';

export async function POST(req: NextRequest) {
    try {
        const user = await getAuthUser(req);
        if (!user) return apiError('E5001', 'احراز هویت الزامی است', 401);
        const { subject, category, priority = 'MEDIUM', description } = await req.json();
        const normalizedSubject = String(subject ?? '').trim();
        const normalizedCategory = String(category ?? '').trim();
        const normalizedPriority = ['LOW', 'MEDIUM', 'HIGH'].includes(String(priority).toUpperCase())
            ? String(priority).toUpperCase()
            : 'MEDIUM';

        if (!normalizedSubject) return apiError('E_INVALID', 'موضوع الزامی است', 400);
        if (normalizedSubject.length < 5) return apiError('E_INVALID', 'موضوع باید حداقل ۵ کاراکتر باشد', 400);
        if (!normalizedCategory) return apiError('E_INVALID', 'دسته‌بندی الزامی است', 400);

        const ticket = await prisma.supportTicket.create({
            data: {
                userId: user.id,
                subject: normalizedSubject.slice(0, 200),
                category: normalizedCategory.slice(0, 60),
                priority: normalizedPriority,
                status: 'OPEN'
            }
        });
        if (description) {
            await prisma.auditLog.create({
                data: {
                    userId: user.id,
                    action: 'SUPPORT_TICKET_CREATED',
                    details: JSON.stringify({ ticketId: ticket.id, description: String(description).slice(0, 4000) }),
                    ip: req.headers.get('x-forwarded-for') ?? undefined,
                    userAgent: req.headers.get('user-agent') ?? undefined,
                }
            });
        }
        return apiResponse({
            ticket_id: ticket.id,
            status: ticket.status,
            category: ticket.category,
            priority: ticket.priority,
            created_at: ticket.createdAt.toISOString(),
        }, 201);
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
