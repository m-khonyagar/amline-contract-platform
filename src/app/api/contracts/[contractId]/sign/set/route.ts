import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiError, apiResponse, getAuthUser } from '@/lib/auth';
import { calculateCommission } from '@/services/commission';
import type { ContractType } from '@/types/contract';
import { getOwnedContractOrError, writeAudit } from '@/app/api/contracts/_shared';

export async function POST(req: NextRequest, { params }: { params: Promise<{ contractId: string }> }) {
  try {
    const authUser = await getAuthUser(req);
    if (!authUser) return apiError('E5001', 'احراز هویت الزامی است', 401);
    const { contractId } = await params;
    const owned = await getOwnedContractOrError(req, contractId, authUser.id);
    if (owned.error) return owned.error;
    const contract = owned.contract!;

    const allSigners = contract.parties
      .filter((party) => party.sideCode !== 'WITNESS')
      .flatMap((party) => party.members);
    const signedMemberIds = new Set(contract.signatures.filter((s) => s.resultStatus === 'SUCCESS').map((s) => s.signerMemberId));

    const allSigned = allSigners.length > 0 && allSigners.every((member) => signedMemberIds.has(member.id));
    if (!allSigned) {
      return apiResponse({
        all_signed: false,
        signed_count: signedMemberIds.size,
        required_count: allSigners.length,
      });
    }

    let commission = contract.commissions[0];
    if (!commission) {
      const amount = contract.financial?.totalAmount ?? 0;
      const calc = calculateCommission(contract.contractType as ContractType, amount);
      commission = await prisma.commissionRecord.create({
        data: {
          contractId,
          totalAmount: calc.commissionAmount,
          vatPercent: calc.vatPercent,
          vatAmount: calc.vatAmount,
          totalWithVat: calc.totalWithVat,
          sideShares: '{}',
          memberShares: '{}',
          status: 'PENDING',
        },
      });
    }

    await prisma.contract.update({
      where: { id: contractId },
      data: { status: 'COMMISSION_PENDING' },
    });
    await writeAudit(contractId, authUser.id, 'SIGN_SET_COMPLETED', req, `commission_id=${commission.id}`);

    return apiResponse({
      all_signed: true,
      contract_status: 'COMMISSION_PENDING',
      commission: {
        id: commission.id,
        total_with_vat: commission.totalWithVat,
        status: commission.status,
      },
    });
  } catch (error) {
    console.error(error);
    return apiError('E_INTERNAL', 'خطای داخلی سرور', 500);
  }
}

