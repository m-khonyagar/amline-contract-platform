import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthUser, apiResponse, apiError } from '@/lib/auth';
import { integrityService } from '@/services/integrity';
import { generateContractText } from '@/engine/template';

export async function POST(req: NextRequest, { params }: { params: Promise<{ contractId: string }> }) {
    try {
        const user = await getAuthUser(req);
        if (!user) return apiError('E5001', 'احراز هویت الزامی است', 401);

        const { contractId } = await params;
        const { otp_code } = await req.json();

        const contract = await prisma.contract.findUnique({
            where: { id: contractId },
            include: { 
                parties: { include: { members: true } },
                versions: { orderBy: { version: 'desc' }, take: 1 }
            }
        });

        if (!contract) return apiError('E8001', 'قرارداد یافت نشد', 404);
        
        // Verify OTP session
        const userRecord = await prisma.user.findUnique({ where: { id: user.id }, select: { mobile: true, identityId: true } });
        if (!userRecord) return apiError('E8002', 'کاربر یافت نشد', 404);

        const session = await prisma.otpSession.findFirst({
            where: { mobile: userRecord.mobile, code: otp_code, purpose: 'SIGNATURE', usedAt: null, expiresAt: { gt: new Date() } }
        });
        if (!session) return apiError('E5002', 'کد OTP نامعتبر یا منقضی شده است', 400);

        await prisma.otpSession.update({ where: { id: session.id }, data: { usedAt: new Date() } });

        const currentVersion = contract.versions[0];
        if (!currentVersion) return apiError('E9001', 'نسخه قرارداد یافت نشد', 404);

        // Generate hash of current content for integrity record
        const currentContent = await generateContractText(contractId);
        const contentHash = integrityService.generateHash(currentContent);

        // Find the member associated with the logged-in user
        const allMembers = contract.parties.flatMap(p => p.members);
        const memberIdentities = await prisma.legalIdentity.findMany({
            where: { mobile: userRecord.mobile }
        });

        const signerMember = allMembers.find(m => memberIdentities.some(idnt => idnt.id === m.identityId));

        if (!signerMember) return apiError('E_INVALID', 'شما به عنوان طرف قرارداد مجاز به امضا نیستید', 403);

        const existing = await prisma.signatureRecord.findFirst({ where: { contractId, signerMemberId: signerMember.id } });
        if (existing) return apiError('E5004', 'شما قبلاً این قرارداد را امضا کرده‌اید', 400);

        await prisma.signatureRecord.create({
            data: {
                contractId,
                contractVersionId: currentVersion.id,
                signerMemberId: signerMember.id,
                signatureMethod: 'SELF',
                otpSessionId: session.id,
                ip: req.headers.get('x-forwarded-for') ?? req.headers.get('remote-addr') ?? '0.0.0.0',
                userAgent: req.headers.get('user-agent') ?? undefined,
                contentHash: contentHash,
                resultStatus: 'SUCCESS'
            }
        });

        // Log the signature with hash for audit trail
        await prisma.auditLog.create({
            data: {
                contractId,
                userId: user.id,
                action: 'CONTRACT_SIGNED',
                newState: contract.status,
                ip: req.headers.get('x-forwarded-for') ?? req.headers.get('remote-addr') ?? undefined,
                userAgent: req.headers.get('user-agent') ?? undefined,
                details: `Signed version ${currentVersion.version}. Content Hash: ${contentHash}`
            }
        });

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
