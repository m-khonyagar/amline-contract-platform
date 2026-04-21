import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiError, apiResponse, getAuthUser } from '@/lib/auth';
import { ensureIdentity, getOwnedContractOrError, writeAudit } from '@/app/api/contracts/_shared';
import { buildRateKey, hitRateLimit } from '@/lib/rateLimit';

export async function POST(req: NextRequest, { params }: { params: Promise<{ contractId: string }> }) {
  try {
    const authUser = await getAuthUser(req);
    if (!authUser) return apiError('E5001', 'احراز هویت الزامی است', 401);
    const { contractId } = await params;
    const owned = await getOwnedContractOrError(req, contractId, authUser.id);
    if (owned.error) return owned.error;

    const body = await req.json();
    if (!body?.mobile) return apiError('E2005', 'شماره موبایل شاهد الزامی است', 400);
    const ip = req.headers.get('x-forwarded-for') ?? req.headers.get('remote-addr') ?? 'unknown';
    const witnessLimit = hitRateLimit(
      buildRateKey(['witness-otp', contractId, body.mobile, ip]),
      { windowMs: 60 * 1000, max: 4 }
    );
    if (witnessLimit.blocked) {
      return apiError('E5008', `تعداد درخواست OTP شاهد بیش از حد مجاز است. ${witnessLimit.retryAfterSec} ثانیه دیگر تلاش کنید.`, 429);
    }

    let witnessParty = await prisma.party.findFirst({ where: { contractId, sideCode: 'WITNESS' } });
    if (!witnessParty) {
      witnessParty = await prisma.party.create({
        data: { contractId, sideCode: 'WITNESS', partyType: 'INDIVIDUAL', responsibilityType: 'SEVERAL' },
      });
    }

    const identity = await ensureIdentity({
      mobile: body.mobile,
      first_name: body.first_name,
      last_name: body.last_name,
      national_id: body.national_id,
      address: body.address,
      postal_code: body.postal_code,
      province: body.province,
      city: body.city,
    });

    let member = await prisma.partyMember.findFirst({
      where: { partyId: witnessParty.id, identityId: identity.id },
    });
    if (!member) {
      member = await prisma.partyMember.create({
        data: {
          partyId: witnessParty.id,
          identityId: identity.id,
          roleInParty: 'WITNESS',
          signatureRuleMode: 'ALL',
        },
      });
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const session = await prisma.otpSession.create({
      data: {
        mobile: body.mobile,
        code,
        purpose: `WITNESS_${contractId}_${member.id}`,
        expiresAt: new Date(Date.now() + 2 * 60 * 1000),
      },
    });

    await writeAudit(contractId, authUser.id, 'WITNESS_OTP_SENT', req, `witness_member_id=${member.id}`);
    return apiResponse({
      witness_member_id: member.id,
      otp_session_id: session.id,
      expires_at: session.expiresAt.toISOString(),
      ...(process.env.NODE_ENV === 'development' ? { code } : {}),
    });
  } catch (error) {
    console.error(error);
    return apiError('E_INTERNAL', 'خطای داخلی سرور', 500);
  }
}

