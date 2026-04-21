import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiResponse, apiError } from '@/lib/auth';
import { validateMobile } from '@/lib/validation';
import { notificationService } from '@/services/notification';
import { buildRateKey, hitRateLimit } from '@/lib/rateLimit';

function generateOtp(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { mobile, purpose = 'LOGIN' } = body;

        const ip = req.headers.get('x-forwarded-for') ?? req.headers.get('remote-addr') ?? 'unknown';
        const otpLimit = hitRateLimit(
            buildRateKey(['otp', mobile, purpose, ip]),
            { windowMs: 60 * 1000, max: 5 }
        );
        if (otpLimit.blocked) {
            return apiError('E5008', `تعداد درخواست OTP بیش از حد مجاز است. ${otpLimit.retryAfterSec} ثانیه دیگر تلاش کنید.`, 429);
        }

        const mobileValidation = validateMobile(mobile);
        if (!mobileValidation.valid) {
            return apiError('E1002', mobileValidation.error!, 400);
        }

        // Check for existing unexpired OTP
        const existing = await prisma.otpSession.findFirst({
            where: {
                mobile,
                purpose,
                expiresAt: { gt: new Date() },
                usedAt: null,
            },
        });

        if (existing && existing.attempts >= 3) {
            return apiError('E5008', 'تعداد تلاش‌های OTP بیش از حد مجاز است', 429);
        }

        const code = generateOtp();
        const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

        await prisma.otpSession.create({
            data: { mobile, code, purpose, expiresAt },
        });

        // Send Real-world simulation SMS
        await notificationService.sendOtp(mobile, code);

        return apiResponse({
            message: 'کد OTP ارسال شد',
            // Only expose in development
            ...(process.env.NODE_ENV === 'development' && { code }),
        });
    } catch (error) {
        console.error('OTP error:', error);
        return apiError('E_INTERNAL', 'خطای داخلی سرور', 500);
    }
}
