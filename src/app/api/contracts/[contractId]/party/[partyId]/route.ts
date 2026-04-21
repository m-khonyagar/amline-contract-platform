import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiError, apiResponse, getAuthUser } from '@/lib/auth';
import { getOwnedContractOrError, writeAudit } from '@/app/api/contracts/_shared';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ contractId: string; partyId: string }> }
) {
  try {
    const user = await getAuthUser(req);
    if (!user) return apiError('E5001', 'احراز هویت الزامی است', 401);
    const { contractId, partyId } = await params;

    const owned = await getOwnedContractOrError(req, contractId, user.id);
    if (owned.error) return owned.error;

    const body = await req.json();
    const current = await prisma.party.findFirst({ where: { id: partyId, contractId } });
    if (!current) return apiError('E8004', 'طرف قرارداد یافت نشد', 404);

    const party = await prisma.party.update({
      where: { id: partyId },
      data: {
        sideCode: body.side_code,
        partyType: body.party_type,
        responsibilityType: body.responsibility_type,
        sharePercentage: body.share_percentage,
      },
      include: { members: true },
    });

    await writeAudit(contractId, user.id, 'PARTY_UPDATED', req, `party_id=${partyId}`);
    return apiResponse({ party });
  } catch (error) {
    console.error(error);
    return apiError('E_INTERNAL', 'خطای داخلی سرور', 500);
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ contractId: string; partyId: string }> }
) {
  try {
    const user = await getAuthUser(req);
    if (!user) return apiError('E5001', 'احراز هویت الزامی است', 401);
    const { contractId, partyId } = await params;

    const owned = await getOwnedContractOrError(req, contractId, user.id);
    if (owned.error) return owned.error;

    const current = await prisma.party.findFirst({ where: { id: partyId, contractId } });
    if (!current) return apiError('E8004', 'طرف قرارداد یافت نشد', 404);

    await prisma.partyMember.deleteMany({ where: { partyId } });
    await prisma.party.delete({ where: { id: partyId } });
    await writeAudit(contractId, user.id, 'PARTY_DELETED', req, `party_id=${partyId}`);

    return new Response(null, { status: 204 });
  } catch (error) {
    console.error(error);
    return apiError('E_INTERNAL', 'خطای داخلی سرور', 500);
  }
}

