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

    const body = await req.json();
    const contract = await prisma.contract.update({
      where: { id: contractId },
      data: {
        effectiveStartDate: body.effective_start_date ? new Date(body.effective_start_date) : undefined,
        effectiveEndDate: body.effective_end_date ? new Date(body.effective_end_date) : undefined,
        officeAppointmentDate: body.office_appointment_date ? new Date(body.office_appointment_date) : undefined,
      },
      select: { id: true, effectiveStartDate: true, effectiveEndDate: true, officeAppointmentDate: true },
    });

    await writeAudit(contractId, user.id, 'CONTRACT_DATING_SAVED', req);
    return apiResponse({ contract });
  } catch (error) {
    console.error(error);
    return apiError('E_INTERNAL', 'خطای داخلی سرور', 500);
  }
}

