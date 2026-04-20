import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthUser, apiResponse, apiError } from '@/lib/auth';

export async function POST(req: NextRequest, { params }: { params: Promise<{ contractId: string }> }) {
    try {
        const user = await getAuthUser(req);
        if (!user) return apiError('E5001', 'احراز هویت الزامی است', 401);
        const { contractId } = await params;
        const { otp_code, otp_session_id } = await req.json();
        if (!otp_code || otp_code.length !== 6) return apiError('E5003', 'کد OTP نامعتبر است', 400);
        const contract = await prisma.contract.findUnique({ where: { id: contractId }, include: { parties: { include: { members: true } }, versions: { orderBy: { version: 'desc' }, take: 1 } } });
        if (!contract) return apiError('E8001', 'قرارداد یافت نشد', 404);
        if (!['AWAITING_SIGNATURES', 'PARTIALLY_SIGNED'].includes(contract.status)) return apiError('E7001', 'قرارداد در وضعیت مناسب برای امضا نیست', 409);
        const userRecord = await prisma.user.findUnique({ where: { id: user.id }, select: { mobile: true } });
        if (!userRecord) return apiError('E8002', 'کاربر یافت نشد', 404);
        const session = await prisma.otpSession.findFirst({ where: { mobile: userRecord.mobile, purpose: 'SIGNATURE', expiresAt: { gt: new Date() }, usedAt: null, ...(otp_session_id && { id: otp_session_id }) }, orderBy: { createdAt: 'desc' } });
        if (!session) return apiError('E5003', 'کد OTP منقضی شده یا یافت نشد', 400);
        if (session.attempts >= 3) return apiError('E5008', 'تعداد تلاش‌های OTP بیش از حد مجاز است', 429);
        if (session.code !== otp_code) {
            await prisma.otpSession.update({ where: { id: session.id }, data: { attempts: { increment: 1 } } });
            return apiError('E5003', 'کد OTP نامعتبر است', 400);
        }
        await prisma.otpSession.update({ where: { id: session.id }, data: { usedAt: new Date() } });
        const currentVersion = contract.versions[0];
        if (!currentVersion) return apiError('E9001', 'نسخه قرارداد یافت نشد', 404);
        const allMembers = contract.parties.flatMap(p => p.members);
        const signerMember = allMembers[0];
        if (!signerMember) return apiError('E_INVALID', 'عضو امضاکننده یافت نشد', 400);
        const existing = await prisma.signatureRecord.findFirst({ where: { contractId, signerMemberId: signerMember.id } });
        if (existing) return apiError('E5004', 'امضای تکراری مجاز نیست', 400);
        await prisma.signatureRecord.create({ data: { contractId, contractVersionId: currentVersion.id, signerMemberId: signerMember.id, signatureMethod: 'SELF', otpSessionId: session.id, ip: req.headers.get('x-forwarded-for') ?? '0.0.0.0', resultStatus: 'SUCCESS' } });
        const signedCount = await prisma.signatureRecord.count({ where: { contractId, resultStatus: 'SUCCESS' } });
        const newStatus = signedCount >= allMembers.length ? 'AWAITING_PAYMENTS' : 'PARTIALLY_SIGNED';
        if (newStatus !== contract.status) await prisma.contract.update({ where: { id: contractId }, data: { status: newStatus } });
        await prisma.auditLog.create({ data: { contractId, userId: user.id, action: 'SIGNATURE_CONFIRMED', oldState: contract.status, newState: newStatus, ip: req.headers.get('x-forwarded-for') ?? undefined } });
        return apiResponse({ signed: true, contract_status: newStatus, signed_at: new Date().toISOString() });
    } catch (e) {
        console.error(e);
        return apiError('E_INTERNAL', 'خطای داخلی سرور', 500);
    }
}
