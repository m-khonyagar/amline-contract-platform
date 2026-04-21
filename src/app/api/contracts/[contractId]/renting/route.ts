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
    const financial = await prisma.contractFinancial.upsert({
      where: { contractId },
      update: {
        monthlyRentAmount: body.monthly_rent_amount != null ? Number(body.monthly_rent_amount) : undefined,
        rentDueDayOfMonth: body.rent_due_day_of_month != null ? Number(body.rent_due_day_of_month) : undefined,
        rentStartDate: body.rent_start_date ? new Date(body.rent_start_date) : undefined,
        rentEndDate: body.rent_end_date ? new Date(body.rent_end_date) : undefined,
        landlordAccountIban: body.landlord_account_iban,
        lateRentPenalty: body.late_rent_penalty != null ? Number(body.late_rent_penalty) : undefined,
        totalAmount: body.total_amount != null ? Number(body.total_amount) : undefined,
        paymentType: body.payment_type || undefined,
        settlementMode: body.settlement_mode || undefined,
      },
      create: {
        contractId,
        totalAmount: Number(body.total_amount ?? body.monthly_rent_amount ?? 0),
        currency: body.currency || 'RIAL',
        paymentType: body.payment_type || 'CASH',
        settlementMode: body.settlement_mode || 'IMMEDIATE',
        monthlyRentAmount: body.monthly_rent_amount != null ? Number(body.monthly_rent_amount) : null,
        rentDueDayOfMonth: Number(body.rent_due_day_of_month ?? 1),
        rentStartDate: body.rent_start_date ? new Date(body.rent_start_date) : null,
        rentEndDate: body.rent_end_date ? new Date(body.rent_end_date) : null,
        landlordAccountIban: body.landlord_account_iban,
        lateRentPenalty: body.late_rent_penalty != null ? Number(body.late_rent_penalty) : null,
      },
    });

    await writeAudit(contractId, user.id, 'RENTING_SAVED', req);
    return apiResponse({ financial });
  } catch (error) {
    console.error(error);
    return apiError('E_INTERNAL', 'خطای داخلی سرور', 500);
  }
}

