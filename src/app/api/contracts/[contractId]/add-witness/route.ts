import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiError, apiResponse, getAuthUser } from '@/lib/auth';
import { getOwnedContractOrError, writeAudit } from '@/app/api/contracts/_shared';

export async function POST(req: NextRequest, { params }: { params: Promise<{ contractId: string }> }) {
  try {
    const authUser = await getAuthUser(req);
    if (!authUser) return apiError('E5001', 'احراز هویت الزامی است', 401);
    const { contractId } = await params;
    const owned = await getOwnedContractOrError(req, contractId, authUser.id);
    if (owned.error) return owned.error;

    const existing = await prisma.party.findFirst({ where: { contractId, sideCode: 'WITNESS' } });
    const witnessParty =
      existing ??
      (await prisma.party.create({
        data: {
          contractId,
          sideCode: 'WITNESS',
          partyType: 'INDIVIDUAL',
          responsibilityType: 'SEVERAL',
        },
      }));

    await writeAudit(contractId, authUser.id, 'WITNESS_FLOW_OPENED', req, `party_id=${witnessParty.id}`);
    return apiResponse({ enabled: true, witness_party_id: witnessParty.id });
  } catch (error) {
    console.error(error);
    return apiError('E_INTERNAL', 'خطای داخلی سرور', 500);
  }
}

