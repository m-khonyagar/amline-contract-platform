import { NextRequest } from 'next/server';
import { apiError, apiResponse } from '@/lib/auth';
import { calculateCommission } from '@/services/commission';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rent = Number(body?.monthly_rent ?? body?.rent_amount ?? 0);
    const deposit = Number(body?.deposit_amount ?? body?.rahn_amount ?? 0);
    const amountFromPayload = Number(body?.amount ?? 0);

    // Compatibility with legacy payload shapes.
    const amount = amountFromPayload > 0 ? amountFromPayload : deposit + rent * 12;
    if (!amount || Number.isNaN(amount) || amount <= 0) {
      return apiError('E4001', 'مبلغ معتبر برای محاسبه کمیسیون اجاره ارسال نشده است', 400);
    }

    return apiResponse(calculateCommission('RENT', amount, 'TOMAN'));
  } catch (error) {
    console.error(error);
    return apiError('E_INTERNAL', 'خطای داخلی سرور', 500);
  }
}

