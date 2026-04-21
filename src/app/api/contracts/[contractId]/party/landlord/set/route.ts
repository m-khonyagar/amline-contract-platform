import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiError, apiResponse, getAuthUser } from '@/lib/auth';
import { getOwnedContractOrError, writeAudit } from '@/app/api/contracts/_shared';

export async function POST(req: NextRequest, { params }: { params: Promise<{ contractId: string }> }) {
  try {
    const user = await getAuthUser(req);
    if (!user) return apiError('E5001', 'احراز هویت الزامی است', 401);
    const { contractId } = await params;

    const owned = await getOwnedContractOrError(req, contractId, user.id);
    if (owned.error) return owned.error;

    const landlords = await prisma.party.findMany({
      where: { contractId, sideCode: 'LANDLORD' },
      include: { members: true },
    });
    if (landlords.length === 0) return apiError('E2002', 'اطلاعات مالک ثبت نشده است', 400);
    if (landlords.some((p) => p.members.length === 0)) return apiError('E2003', 'برای هر مالک باید حداقل یک عضو ثبت شود', 400);

    await writeAudit(contractId, user.id, 'LANDLORD_SET_VALIDATED', req);
    return apiResponse({
      valid: true,
      landlords_count: landlords.length,
      members_count: landlords.reduce((acc, item) => acc + item.members.length, 0),
    });
  } catch (error) {
    console.error(error);
    return apiError('E_INTERNAL', 'خطای داخلی سرور', 500);
  }
}

