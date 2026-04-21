import { NextRequest } from 'next/server';
import { paymentService } from '@/services/payment';
import { apiResponse, apiError } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get('session');
    const authority = searchParams.get('authority');

    if (!sessionId || !authority) {
      return apiError('E_INVALID', 'پارامترهای بازگشت نامعتبر است', 400);
    }

    const success = await paymentService.verifyTransaction(sessionId, authority);

    return apiResponse({ 
      success, 
      message: success ? 'پرداخت با موفقیت تایید شد' : 'پرداخت ناموفق بود' 
    });
  } catch (error) {
    console.error('Payment callback error:', error);
    return apiError('E_INTERNAL', 'خطای داخلی سرور', 500);
  }
}
