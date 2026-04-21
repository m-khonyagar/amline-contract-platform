import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthUser, apiResponse, apiError } from '@/lib/auth';
import { notificationService } from '@/services/notification';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ contractId: string }> }
) {
  try {
    const user = await getAuthUser(req);
    if (!user) return apiError('E5001', 'احراز هویت الزامی است', 401);

    const { contractId } = await params;
    const { action, note } = await req.json(); // action: 'ACCEPT' | 'REJECT'

    const contract = await prisma.contract.findUnique({
      where: { id: contractId },
      include: { creator: { select: { mobile: true } } }
    });

    if (!contract) return apiError('E8001', 'قرارداد یافت نشد', 404);
    if (contract.status !== 'AWAITING_COUNTERPARTY') {
      return apiError('E7001', 'قرارداد در وضعیتی نیست که قابل تایید/رد باشد', 409);
    }

    let newStatus = contract.status;
    let auditAction = '';

    if (action === 'ACCEPT') {
      newStatus = 'AWAITING_SIGNATURES';
      auditAction = 'COUNTERPARTY_ACCEPTED';
    } else if (action === 'REJECT') {
      newStatus = 'AWAITING_COUNTERPARTY_FIX';
      auditAction = 'COUNTERPARTY_REQUEST_FIX';
    } else {
      return apiError('E_INVALID', 'عملیات نامعتبر است', 400);
    }

    await prisma.contract.update({
      where: { id: contractId },
      data: { status: newStatus }
    });

    await prisma.auditLog.create({
      data: {
        contractId,
        userId: user.id,
        action: auditAction,
        oldState: contract.status,
        newState: newStatus,
        ip: req.headers.get('x-forwarded-for') ?? undefined,
      }
    });

    // Notify creator
    await notificationService.sendStatusUpdate(
      contract.creator.mobile,
      contract.id,
      newStatus
    );

    return apiResponse({ status: newStatus, message: 'پاسخ شما با موفقیت ثبت شد' });
  } catch (error) {
    console.error('Counterparty response error:', error);
    return apiError('E_INTERNAL', 'خطای داخلی سرور', 500);
  }
}
