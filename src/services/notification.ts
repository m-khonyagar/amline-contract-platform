/**
 * Notification Service for Amline Platform
 * Handles SMS and In-app notifications
 */

export interface SmsPayload {
  mobile: string;
  template: string;
  params: Record<string, string>;
}

export const notificationService = {
  /**
   * Sends an SMS using the specified template and parameters
   * In development: logs to console
   * In production: integrates with providers like Kavenegar or Mediana
   */
  sendSms: async (payload: SmsPayload): Promise<boolean> => {
    const { mobile, template, params } = payload;
    
    // Logic for parameter replacement in logs for clarity
    let message = `[SMS Template: ${template}] to ${mobile}: `;
    Object.entries(params).forEach(([key, value]) => {
      message += `${key}=${value} `;
    });

    console.log(`%c${message}`, 'color: #007bff; font-weight: bold;');

    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 500));

    // To integrate real SMS provider:
    /*
    const apiKey = process.env.SMS_API_KEY;
    const response = await fetch('https://api.provider.com/v1/sms/send', {
      method: 'POST',
      body: JSON.stringify({ to: mobile, template, params }),
      headers: { 'Authorization': `Bearer ${apiKey}` }
    });
    return response.ok;
    */

    return true;
  },

  /**
   * Send OTP code via SMS
   */
  sendOtp: async (mobile: string, code: string): Promise<boolean> => {
    return notificationService.sendSms({
      mobile,
      template: 'amline-otp',
      params: { code }
    });
  },

  /**
   * Send contract invitation to counterparty
   */
  sendInvitation: async (mobile: string, contractId: string, creatorName: string): Promise<boolean> => {
    return notificationService.sendSms({
      mobile,
      template: 'amline-invite',
      params: { 
        creator: creatorName, 
        link: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/contracts/invite/${contractId}`
      }
    });
  },

  /**
   * Notify about status change
   */
  sendStatusUpdate: async (mobile: string, contractId: string, newStatus: string): Promise<boolean> => {
    return notificationService.sendSms({
      mobile,
      template: 'amline-status-update',
      params: { 
        contractId: contractId.slice(0, 8).toUpperCase(),
        status: newStatus
      }
    });
  }
};
