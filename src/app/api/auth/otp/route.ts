import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiResponse, apiError } from '@/lib/auth';
import { validateMobile } from '@/lib/validation';

function generateOtp(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { mobile, purpose = 'LOGIN' } = body;

        const v = validateMobile(mobile);
        if (!v.valid) return apiError('E1002', v.error!, 400);

        const existing = await prisma.otpSession.findFirst({
            where: { mobile, purpose, expiresAt: { gt: new Date() }, usedAt: null },
        });
        if (existing && existing.attempts >= 3) {
            return apiError('E5008', 'تعداد تلاش‌های OTP بیش از حد مجاز است', 429);
        }

        const code = generateOtp();
        await prisma.otpSession.create({
            data: { mobile, code, purpose, expiresAt: new Date(Date.now() + 5 * 60 * 1000) },
        });

        console.log(`[OTP] ${mobile}: ${code}`);

        return apiResponse({
            message: 'کد OTP ارسال شد',
            ...(process.env.NODE_ENV === 'development' && { code }),
        });
    } catch (e) {
        console.error(e);
        return apiError('E_INTERNAL', 'خطای داخلی سرور', 500);
    }
}
