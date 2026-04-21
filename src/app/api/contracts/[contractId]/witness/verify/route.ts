import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiError, apiResponse, getAuthUser } from '@/lib/auth';
import { ensureContractVersion, getOwnedContractOrError, writeAudit } from '@/app/api/contracts/_shared';

export async function POST(req: NextRequest, { params }: { params: Promise<{ contractId: string }> }) {
  try {
    const authUser = await getAuthUser(req);
    if (!authUser) return apiError('E5001', 'احراز هویت الزامی است', 401);
    const { contractId } = await params;
    const owned = await getOwnedContractOrError(req, contractId, authUser.id);
    if (owned.error) return owned.error;

    const body = await req.json();
    if (!body?.otp_code) return apiError('E5002', 'کد OTP الزامی است', 400);

    const session = await prisma.otpSession.findFirst({
      where: {
        code: body.otp_code,
        purpose: { startsWith: `WITNESS_${contractId}_` },
        usedAt: null,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });
    if (!session) return apiError('E5002', 'کد OTP نامعتبر یا منقضی شده است', 400);

    const witnessMemberId = body.witness_member_id || session.purpose.split('_').slice(-1)[0];
    const witnessMember = await prisma.partyMember.findUnique({ where: { id: witnessMemberId } });
    if (!witnessMember) return apiError('E8005', 'شاهد یافت نشد', 404);

    const existing = await prisma.signatureRecord.findFirst({
      where: { contractId, signerMemberId: witnessMember.id, resultStatus: 'SUCCESS' },
    });
    if (existing) return apiError('E5004', 'شاهد قبلا تایید شده است', 400);

    const version = await ensureContractVersion(contractId);
    await prisma.otpSession.update({ where: { id: session.id }, data: { usedAt: new Date() } });
    const signature = await prisma.signatureRecord.create({
      data: {
        contractId,
        contractVersionId: version.id,
        signerMemberId: witnessMember.id,
        signatureMethod: 'SELF',
        otpSessionId: session.id,
        resultStatus: 'SUCCESS',
      },
    });

    await writeAudit(contractId, authUser.id, 'WITNESS_VERIFIED', req, `witness_member_id=${witnessMember.id}`);
    return apiResponse({ verified: true, signature_id: signature.id });
  } catch (error) {
    console.error(error);
    return apiError('E_INTERNAL', 'خطای داخلی سرور', 500);
  }
}

