import { prisma } from './prisma';

export enum UserRole {
  ADMIN = 'ADMIN',
  CONSULTANT = 'CONSULTANT',
  CLIENT = 'CLIENT'
}

export const permissionService = {
  /**
   * Checks if a user has access to a specific contract
   */
  canAccessContract: async (userId: string, contractId: string): Promise<boolean> => {
    const contract = await prisma.contract.findUnique({
      where: { id: contractId },
      include: {
        parties: {
          include: {
            members: {
              include: {
                identity: true
              }
            }
          }
        }
      }
    });

    if (!contract) return false;

    // 1. Creator (Consultant) has access
    if (contract.createdBy === userId) return true;

    // 2. Admin has access
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (user?.role === 'ADMIN') return true;

    // 3. Party members have access
    const userMobile = user?.mobile;
    const isMember = contract.parties.some(p => 
      p.members.some(m => m.identity?.mobile === userMobile)
    );

    return isMember;
  },

  /**
   * Checks if a user can edit a contract
   */
  canEditContract: async (userId: string, contractId: string): Promise<boolean> => {
    const contract = await prisma.contract.findUnique({
      where: { id: contractId }
    });

    if (!contract) return false;

    // Only creator or admin can edit, and only in DRAFT/FIX states
    const editableStatuses = ['DRAFT', 'AWAITING_COUNTERPARTY_FIX'];
    if (!editableStatuses.includes(contract.status)) return false;

    if (contract.createdBy === userId) return true;

    const user = await prisma.user.findUnique({ where: { id: userId } });
    return user?.role === 'ADMIN';
  }
};
