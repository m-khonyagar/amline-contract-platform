import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiError, apiResponse, getAuthUser } from '@/lib/auth';
import { ensureContractVersion, ensureIdentity, getOwnedContractOrError, writeAudit } from '@/app/api/contracts/_shared';

async function resolveSignerMember(contractId: string, payload: any) {
  if (payload.signer_id) {
    const member = await prisma.partyMember.findUnique({ where: { id: payload.signer_id } });
    if (member) return member;
  }

  if (payload.party_id) {
    const member = await prisma.partyMember.findFirst({
      where: { partyId: payload.party_id },
      orderBy: { signatureOrder: 'asc' },
    });
    if (member) return member;
  }

  if (payload.user_id) {
    const user = await prisma.user.findUnique({ where: { id: payload.user_id }, select: { mobile: true } });
    if (!user?.mobile) return null;

    const identity = await ensureIdentity({
      mobile: user.mobile,
      first_name: 'مالک',
      last_name: 'قرارداد',
      national_id: `OWNER${Date.now()}${Math.floor(Math.random() * 100)}`,
    });

    let ownerParty = await prisma.party.findFirst({ where: { contractId, sideCode: 'OWNER_USER' } });
    if (!ownerParty) {
      ownerParty = await prisma.party.create({
        data: { contractId, sideCode: 'OWNER_USER', partyType: 'INDIVIDUAL', responsibilityType: 'SEVERAL' },
      });
    }

    const existing = await prisma.partyMember.findFirst({
      where: { partyId: ownerParty.id, identityId: identity.id },
    });
    if (existing) return existing;

    return prisma.partyMember.create({
      data: {
        partyId: ownerParty.id,
        identityId: identity.id,
        roleInParty: 'CONTRACT_OWNER',
        signatureRuleMode: 'ALL',
      },
    });
  }

  return null;
}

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
        purpose: { startsWith: `SIGN_${contractId}_` },
        usedAt: null,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });
    if (!session) return apiError('E5002', 'کد OTP نامعتبر یا منقضی شده است', 400);

    const signer = await resolveSignerMember(contractId, body);
    if (!signer) return apiError('E2004', 'امضاکننده یافت نشد', 404);

    const exists = await prisma.signatureRecord.findFirst({
      where: { contractId, signerMemberId: signer.id, resultStatus: 'SUCCESS' },
    });
    if (exists) return apiError('E5004', 'این امضاکننده قبلا امضا کرده است', 400);

    const version = await ensureContractVersion(contractId);
    await prisma.otpSession.update({ where: { id: session.id }, data: { usedAt: new Date() } });
    const signature = await prisma.signatureRecord.create({
      data: {
        contractId,
        contractVersionId: version.id,
        signerMemberId: signer.id,
        signatureMethod: 'SELF',
        otpSessionId: session.id,
        resultStatus: 'SUCCESS',
        ip: req.headers.get('x-forwarded-for') ?? req.headers.get('remote-addr') ?? undefined,
        userAgent: req.headers.get('user-agent') ?? undefined,
      },
    });

    await writeAudit(contractId, authUser.id, 'SIGN_VERIFIED', req, `signer_member_id=${signer.id}`);
    return apiResponse({ verified: true, signature_id: signature.id, signed_at: signature.signedAt.toISOString() });
  } catch (error) {
    console.error(error);
    return apiError('E_INTERNAL', 'خطای داخلی سرور', 500);
  }
}

