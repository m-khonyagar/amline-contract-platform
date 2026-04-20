import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiResponse, apiError, createToken } from '@/lib/auth';
import { validateMobile } from '@/lib/validation';

export async function POST(req: NextRequest) {
    try {
        const { mobile } = await req.json();
        const v = validateMobile(mobile);
        if (!v.valid) return apiError('E1002', v.error!, 400);

        let user = await prisma.user.findUnique({ where: { mobile } });
        if (!user) user = await prisma.user.create({ data: { mobile, kycLevel: 1 } });

        return apiResponse({ token: createToken(user.id), userId: user.id, kycLevel: user.kycLevel }, 201);
    } catch (e) {
        console.error(e);
        return apiError('E_INTERNAL', 'خطای داخلی سرور', 500);
    }
}
