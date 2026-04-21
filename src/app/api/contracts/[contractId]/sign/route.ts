import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiError, apiResponse, getAuthUser } from '@/lib/auth';
import { getOwnedContractOrError, writeAudit } from '@/app/api/contracts/_shared';
import { buildRateKey, hitRateLimit } from '@/lib/rateLimit';

async function resolveTargetMobile(payload: any) {
  if (payload.party_id) {
    const member = await prisma.partyMember.findFirst({
      where: { partyId: payload.party_id },
      include: { identity: true },
    });
    if (!member?.identity?.mobile) return null;
    return { mobile: member.identity.mobile, target: `party:${payload.party_id}` };
  }
  if (payload.signer_id) {
    const member = await prisma.partyMember.findUnique({
      where: { id: payload.signer_id },
      include: { identity: true },
    });
    if (!member?.identity?.mobile) return null;
    return { mobile: member.identity.mobile, target: `signer:${payload.signer_id}` };
  }
  if (payload.user_id) {
    const user = await prisma.user.findUnique({ where: { id: payload.user_id }, select: { mobile: true } });
    if (!user?.mobile) return null;
    return { mobile: user.mobile, target: `user:${payload.user_id}` };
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
    const ip = req.headers.get('x-forwarded-for') ?? req.headers.get('remote-addr') ?? 'unknown';
    const signLimit = hitRateLimit(
      buildRateKey(['sign-otp', contractId, authUser.id, ip]),
      { windowMs: 60 * 1000, max: 6 }
    );
    if (signLimit.blocked) {
      return apiError('E5008', `درخواست ارسال کد امضا بیش از حد مجاز است. ${signLimit.retryAfterSec} ثانیه دیگر تلاش کنید.`, 429);
    }

    const target = await resolveTargetMobile(body);
    if (!target) return apiError('E2004', 'پارامتر امضاکننده معتبر نیست', 400);

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const session = await prisma.otpSession.create({
      data: {
        mobile: target.mobile,
        code,
        purpose: `SIGN_${contractId}_${target.target}`,
        expiresAt: new Date(Date.now() + 2 * 60 * 1000),
      },
    });

    await writeAudit(contractId, authUser.id, 'SIGN_OTP_SENT', req, target.target);
    return apiResponse({
      otp_session_id: session.id,
      expires_at: session.expiresAt.toISOString(),
      ...(process.env.NODE_ENV === 'development' ? { code } : {}),
    });
  } catch (error) {
    console.error(error);
    return apiError('E_INTERNAL', 'خطای داخلی سرور', 500);
  }
}

