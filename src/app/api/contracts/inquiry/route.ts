import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiError, apiResponse } from '@/lib/auth';

function normalizeInput(value: string) {
  return value.trim();
}

export async function POST(req: NextRequest) {
  try {
    const { contract_id, tracking_code } = await req.json();

    const contractId = normalizeInput(String(contract_id || ''));
    const trackingCode = normalizeInput(String(tracking_code || ''));

    if (!contractId && !trackingCode) {
      return apiError('E_INVALID', 'شناسه قرارداد یا کد رهگیری الزامی است', 400);
    }

    let contract = null;
    try {
      contract = await prisma.contract.findFirst({
        where: {
          OR: [
            ...(contractId ? [{ id: contractId }] : []),
            ...(trackingCode ? [{ trackingCode }] : []),
          ],
        },
        include: {
          parties: { include: { members: true } },
          signatures: true,
          financial: true,
        },
      });
    } catch (dbError: any) {
      if (dbError?.code === 'P2021') {
        return apiResponse({
          found: false,
          unavailable: true,
          message: 'پایگاه داده هنوز آماده نیست. لطفا migration اولیه را اجرا کنید.',
        });
      }
      throw dbError;
    }

    if (!contract) {
      return apiError('E_NOT_FOUND', 'قراردادی با این اطلاعات یافت نشد', 404);
    }

    return apiResponse({
      found: true,
      contract: {
        id: contract.id,
        trackingCode: contract.trackingCode,
        contractType: contract.contractType,
        contractSubtype: contract.contractSubtype,
        title: contract.title,
        status: contract.status,
        createdAt: contract.createdAt,
        effectiveStartDate: contract.effectiveStartDate,
        effectiveEndDate: contract.effectiveEndDate,
        signedCount: contract.signatures.length,
        partiesCount: contract.parties.length,
        amount: contract.financial?.totalAmount ?? null,
      },
    });
  } catch (error) {
    console.error(error);
    return apiError('E_INTERNAL', 'خطای داخلی سرور', 500);
  }
}
