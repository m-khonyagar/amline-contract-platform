import { prisma } from '@/lib/prisma';

export interface AnalyticsSummary {
  totalContracts: number;
  activeContracts: number;
  completedContracts: number;
  totalVolume: number;
  recentSignatures: number;
  contractsByType: Record<string, number>;
}

export const analyticsService = {
  /**
   * Generates a summary for the admin dashboard
   */
  getSummary: async (): Promise<AnalyticsSummary> => {
    const [total, active, completed, financialData, signatures] = await Promise.all([
      prisma.contract.count(),
      prisma.contract.count({ where: { status: 'ACTIVE' } }),
      prisma.contract.count({ where: { status: 'COMPLETED' } }),
      prisma.contractFinancial.aggregate({
        _sum: { totalAmount: true }
      }),
      prisma.signatureRecord.count({
        where: { signedAt: { gt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } }
      })
    ]);

    const byType = await prisma.contract.groupBy({
      by: ['contractType'],
      _count: true
    });

    const contractsByType: Record<string, number> = {};
    byType.forEach(item => {
      contractsByType[item.contractType] = item._count;
    });

    return {
      totalContracts: total,
      activeContracts: active,
      completedContracts: completed,
      totalVolume: financialData._sum.totalAmount || 0,
      recentSignatures: signatures,
      contractsByType
    };
  }
};
