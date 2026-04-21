import { NextRequest } from 'next/server';
import { apiError, apiResponse } from '@/lib/auth';
import { calculateCommission } from '@/services/commission';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const amount = Number(body?.amount ?? body?.sale_amount ?? body?.total_amount ?? 0);

    if (!amount || Number.isNaN(amount) || amount <= 0) {
      return apiError('E4001', 'مبلغ معتبر برای محاسبه کمیسیون فروش ارسال نشده است', 400);
    }

    return apiResponse(calculateCommission('SALE', amount, 'TOMAN'));
  } catch (error) {
    console.error(error);
    return apiError('E_INTERNAL', 'خطای داخلی سرور', 500);
  }
}

