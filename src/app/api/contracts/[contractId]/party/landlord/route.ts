import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiError, apiResponse, getAuthUser } from '@/lib/auth';
import { ensureIdentity, getOwnedContractOrError, writeAudit } from '@/app/api/contracts/_shared';

export async function POST(req: NextRequest, { params }: { params: Promise<{ contractId: string }> }) {
  try {
    const user = await getAuthUser(req);
    if (!user) return apiError('E5001', 'احراز هویت الزامی است', 401);
    const { contractId } = await params;

    const owned = await getOwnedContractOrError(req, contractId, user.id);
    if (owned.error) return owned.error;

    const body = await req.json();
    const members = Array.isArray(body?.members) ? body.members : [];
    if (members.length === 0) return apiError('E2002', 'حداقل یک مالک باید ارسال شود', 400);

    const party = await prisma.party.create({
      data: {
        contractId,
        sideCode: 'LANDLORD',
        partyType: body.party_type || 'INDIVIDUAL',
        responsibilityType: body.responsibility_type || 'SEVERAL',
        sharePercentage: body.share_percentage,
      },
    });

    for (const member of members) {
      const identity = await ensureIdentity(member);
      await prisma.partyMember.create({
        data: {
          partyId: party.id,
          identityId: identity.id,
          roleInParty: member.role_in_party || 'OWNER',
          signatureRuleMode: member.signature_rule_mode || 'ALL',
          signatureRuleValue: member.signature_rule_value,
          signatureOrder: member.signature_order,
        },
      });
    }

    await writeAudit(contractId, user.id, 'LANDLORD_ADDED', req, `party_id=${party.id}`);
    return apiResponse({ party_id: party.id, side_code: 'LANDLORD' }, 201);
  } catch (error) {
    console.error(error);
    return apiError('E_INTERNAL', 'خطای داخلی سرور', 500);
  }
}

