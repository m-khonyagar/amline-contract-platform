import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiResponse, apiError, createToken } from '@/lib/auth';
import { validateMobile } from '@/lib/validation';

export async function POST(req: NextRequest) {
    try {
        const { mobile, code, purpose = 'LOGIN' } = await req.json();

        const v = validateMobile(mobile);
        if (!v.valid) return apiError('E1002', v.error!, 400);
        if (!code || code.length !== 6) return apiError('E5003', 'کد OTP نامعتبر است', 400);

        const session = await prisma.otpSession.findFirst({
            where: { mobile, purpose, expiresAt: { gt: new Date() }, usedAt: null },
            orderBy: { createdAt: 'desc' },
        });

        if (!session) return apiError('E5003', 'کد OTP منقضی شده یا یافت نشد', 400);
        if (session.attempts >= 3) return apiError('E5008', 'تعداد تلاش‌های OTP بیش از حد مجاز است', 429);

        if (session.code !== code) {
            await prisma.otpSession.update({ where: { id: session.id }, data: { attempts: { increment: 1 } } });
            return apiError('E5003', 'کد OTP نامعتبر است', 400);
        }

        await prisma.otpSession.update({ where: { id: session.id }, data: { usedAt: new Date() } });

        let user = await prisma.user.findUnique({ where: { mobile } });
        if (!user) user = await prisma.user.create({ data: { mobile, kycLevel: 1 } });
        await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });

        return apiResponse({
            token: createToken(user.id),
            userId: user.id,
            mobile: user.mobile,
            kycLevel: user.kycLevel,
            role: user.role,
        });
    } catch (e) {
        console.error(e);
        return apiError('E_INTERNAL', 'خطای داخلی سرور', 500);
    }
}
