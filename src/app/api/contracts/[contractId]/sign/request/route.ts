import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthUser, apiResponse, apiError } from '@/lib/auth';

export async function POST(req: NextRequest, { params }: { params: Promise<{ contractId: string }> }) {
    try {
        const user = await getAuthUser(req);
        if (!user) return apiError('E5001', 'احراز هویت الزامی است', 401);
        const { contractId } = await params;
        const contract = await prisma.contract.findUnique({ where: { id: contractId }, select: { id: true, status: true } });
        if (!contract) return apiError('E8001', 'قرارداد یافت نشد', 404);
        if (!['AWAITING_SIGNATURES', 'PARTIALLY_SIGNED'].includes(contract.status)) return apiError('E7001', 'قرارداد در وضعیت مناسب برای امضا نیست', 409);
        const userRecord = await prisma.user.findUnique({ where: { id: user.id }, select: { mobile: true } });
        if (!userRecord) return apiError('E8002', 'کاربر یافت نشد', 404);
        const code = Math.floor(100000 + Math.random() * 900000).toString();
        const session = await prisma.otpSession.create({ data: { mobile: userRecord.mobile, code, purpose: 'SIGNATURE', expiresAt: new Date(Date.now() + 5 * 60 * 1000) } });
        console.log(`[SIGN OTP] ${userRecord.mobile}: ${code}`);
        return apiResponse({ otp_session_id: session.id, message: 'کد OTP برای امضا ارسال شد', ...(process.env.NODE_ENV === 'development' && { code }) });
    } catch (e) {
        console.error(e);
        return apiError('E_INTERNAL', 'خطای داخلی سرور', 500);
    }
}
