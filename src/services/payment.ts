import { prisma } from '@/lib/prisma';

export interface PaymentGatewayResponse {
  sessionId: string;
  gatewayUrl: string;
}

export const paymentService = {
  /**
   * Initialize a payment session
   */
  initSession: async (paymentId: string, amount: number): Promise<PaymentGatewayResponse> => {
    // In production: call bank API (Zarinpal, Saman, etc.)
    // For now: simulate a redirect to our own mock payment page
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const gatewayUrl = `${baseUrl}/payment/mock?session=${paymentId}&amount=${amount}`;
    
    return {
      sessionId: paymentId,
      gatewayUrl
    };
  },

  /**
   * Verify a transaction after callback
   */
  verifyTransaction: async (paymentId: string, authority: string): Promise<boolean> => {
    // In production: call bank verify API
    // For now: assume success if authority is "MOCK_OK"
    const isSuccess = authority === 'MOCK_OK';
    
    if (isSuccess) {
      const payment = await prisma.paymentTransaction.update({
        where: { id: paymentId },
        data: { 
          status: 'SUCCESS',
          paidAt: new Date(),
          externalRef: `REF-${Date.now()}`
        }
      });

      // Update related contract status if this was a commission payment
      if (payment.relatedEntityType === 'COMMISSION') {
        await prisma.contract.update({
          where: { id: payment.contractId },
          data: { status: 'UNDER_REVIEW' }
        });
      }
    } else {
      await prisma.paymentTransaction.update({
        where: { id: paymentId },
        data: { status: 'FAILED' }
      });
    }

    return isSuccess;
  }
};
