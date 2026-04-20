import { NextRequest } from 'next/server';
import { apiResponse, apiError } from '@/lib/auth';
import { calculateCommission } from '@/services/commission';
import type { ContractType } from '@/types/contract';

export async function POST(req: NextRequest) {
    try {
        const { contract_type, amount, currency = 'TOMAN' } = await req.json();
        if (!contract_type) return apiError('E2001', 'نوع قرارداد الزامی است', 400);
        if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) return apiError('E4001', 'مبلغ باید مثبت باشد', 400);
        return apiResponse(calculateCommission(contract_type as ContractType, Number(amount), currency));
    } catch (e) {
        console.error(e);
        return apiError('E_INTERNAL', 'خطای داخلی سرور', 500);
    }
}
