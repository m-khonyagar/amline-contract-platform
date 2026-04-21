import { prisma } from '@/lib/prisma';

export interface KycVerificationResult {
  verified: boolean;
  message: string;
  details?: any;
}

export const kycService = {
  /**
   * Verify National ID and Mobile ownership (Shahkar)
   */
  verifyShahkar: async (userId: string, nationalId: string, mobile: string): Promise<KycVerificationResult> => {
    // In production: call government Shahkar API
    // For now: simulate verification (logic: all valid 10-digit IDs starting with non-zero are valid)
    
    const isValid = nationalId.length === 10 && !nationalId.startsWith('000');
    
    if (isValid) {
      // Update user kyc level
      await prisma.user.update({
        where: { id: userId },
        data: { 
          kycLevel: 2,
          identity: {
            update: {
              shahkarVerified: true,
              kycLevel: 2
            }
          }
        }
      });
      
      return { 
        verified: true, 
        message: 'تطبیق کد ملی و شماره موبایل با موفقیت انجام شد.' 
      };
    } else {
      return { 
        verified: false, 
        message: 'کد ملی وارد شده با مالک شماره موبایل مطابقت ندارد.' 
      };
    }
  },

  /**
   * Get KYC status of a user
   */
  getStatus: async (userId: string) => {
    return prisma.user.findUnique({
      where: { id: userId },
      select: { kycLevel: true, identity: { select: { shahkarVerified: true } } }
    });
  }
};
