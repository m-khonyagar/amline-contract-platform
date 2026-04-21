import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthUser, apiResponse, apiError } from '@/lib/auth';
import { calculateCommission } from '@/services/commission';
import { paymentService } from '@/services/payment';
import type { ContractType } from '@/types/contract';

export async function POST(req: NextRequest, { params }: { params: Promise<{ contractId: string }> }) {
    try {
        const user = await getAuthUser(req);
        if (!user) return apiError('E5001', 'احراز هویت الزامی است', 401);
        const { contractId } = await params;
        const contract = await prisma.contract.findUnique({ where: { id: contractId }, include: { financial: true } });
        if (!contract) return apiError('E8001', 'قرارداد یافت نشد', 404);
        if (contract.createdBy !== user.id) return apiError('E7005', 'دسترسی ممنوع است', 403);
        if (contract.status !== 'COMMISSION_PENDING' && contract.status !== 'AWAITING_PAYMENTS') return apiError('E7001', 'قرارداد در وضعیت مناسب برای پرداخت کمیسیون نیست', 409);
        
        const amount = contract.financial?.totalAmount ?? 0;
        const commission = calculateCommission(contract.contractType as ContractType, amount);
        
        const commissionRecord = await prisma.commissionRecord.create({ 
            data: { 
                contractId, 
                totalAmount: commission.commissionAmount, 
                vatPercent: commission.vatPercent, 
                vatAmount: commission.vatAmount, 
                totalWithVat: commission.totalWithVat, 
                sideShares: '{}', 
                memberShares: '{}', 
                status: 'PENDING' 
            } 
        });
        
        const payment = await prisma.paymentTransaction.create({ 
            data: { 
                contractId, 
                relatedEntityType: 'COMMISSION', 
                relatedEntityId: commissionRecord.id, 
                amount: commission.totalWithVat, 
                currency: 'RIAL', 
                gateway: 'ZARINPAL_SIM', 
                status: 'PENDING', 
                paidByUserId: user.id 
            } 
        });

        // Initialize session with the payment service
        const gateway = await paymentService.initSession(payment.id, payment.amount);

        return apiResponse({ 
            session_id: payment.id, 
            gateway_url: gateway.gatewayUrl, 
            amount: commission.totalWithVat, 
            commission_details: commission 
        });
    } catch (e) {
        console.error(e);
        return apiError('E_INTERNAL', 'خطای داخلی سرور', 500);
    }
}
