import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiError, apiResponse, getAuthUser } from '@/lib/auth';
import { ensureIdentity, writeAudit } from '@/app/api/contracts/_shared';

export async function POST(req: NextRequest) {
  try {
    const user = await getAuthUser(req);
    if (!user) return apiError('E5001', 'احراز هویت الزامی است', 401);

    const body = await req.json();
    if (!body?.contract_type) return apiError('E2001', 'نوع قرارداد الزامی است', 400);

    const contract = await prisma.contract.create({
      data: {
        contractType: body.contract_type,
        contractSubtype: body.contract_subtype,
        title: body.title,
        createdBy: user.id,
        status: 'DRAFT',
      },
    });
    await prisma.contractVersion.create({
      data: { contractId: contract.id, version: 1, isLocked: false },
    });

    if (Array.isArray(body.parties)) {
      for (const p of body.parties) {
        const party = await prisma.party.create({
          data: {
            contractId: contract.id,
            sideCode: p.side_code || 'UNKNOWN',
            partyType: p.party_type || 'INDIVIDUAL',
            responsibilityType: p.responsibility_type || 'SEVERAL',
            sharePercentage: p.share_percentage,
          },
        });

        if (Array.isArray(p.members)) {
          for (const m of p.members) {
            const identity = await ensureIdentity(m);
            await prisma.partyMember.create({
              data: {
                partyId: party.id,
                identityId: identity.id,
                roleInParty: m.role_in_party || 'PRIMARY',
                signatureRuleMode: m.signature_rule_mode || 'ALL',
                signatureRuleValue: m.signature_rule_value,
                signatureOrder: m.signature_order,
              },
            });
          }
        }
      }
    }

    await writeAudit(contract.id, user.id, 'CONTRACT_STARTED', req);
    return apiResponse({ contract_id: contract.id, status: contract.status }, 201);
  } catch (error) {
    console.error(error);
    return apiError('E_INTERNAL', 'خطای داخلی سرور', 500);
  }
}

