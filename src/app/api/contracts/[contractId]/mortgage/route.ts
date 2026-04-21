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
        rentSubtype: body.rent_subtype || 'DEPOSIT_AND_RENT',
        paymentType: body.payment_type || 'CASH',
        settlementMode: body.settlement_mode || 'IMMEDIATE',
        totalAmount: Number(body.total_amount ?? body.deposit_amount ?? 0),
        depositAmount: body.deposit_amount != null ? Number(body.deposit_amount) : undefined,
        installmentCount: body.installment_count != null ? Number(body.installment_count) : undefined,
        installments: body.installments ? JSON.stringify(body.installments) : undefined,
      },
      create: {
        contractId,
        totalAmount: Number(body.total_amount ?? body.deposit_amount ?? 0),
        currency: body.currency || 'RIAL',
        paymentType: body.payment_type || 'CASH',
        settlementMode: body.settlement_mode || 'IMMEDIATE',
        rentSubtype: body.rent_subtype || 'DEPOSIT_AND_RENT',
        depositAmount: body.deposit_amount != null ? Number(body.deposit_amount) : null,
        installmentCount: body.installment_count != null ? Number(body.installment_count) : null,
        installments: body.installments ? JSON.stringify(body.installments) : null,
      },
    });

    await writeAudit(contractId, user.id, 'MORTGAGE_SAVED', req);
    return apiResponse({ financial });
  } catch (error) {
    console.error(error);
    return apiError('E_INTERNAL', 'خطای داخلی سرور', 500);
  }
}

