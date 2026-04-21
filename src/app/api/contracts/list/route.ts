import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiError, apiResponse, getAuthUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthUser(req);
    if (!user) return apiError('E5001', 'احراز هویت الزامی است', 401);

    const { searchParams } = new URL(req.url);
    const page = Math.max(1, Number(searchParams.get('page') ?? 1));
    const pageSize = Math.min(100, Number(searchParams.get('page_size') ?? 20));
    const status = searchParams.get('status');
    const contractType = searchParams.get('contract_type');
    const all = searchParams.get('all') === 'true';
    if (all && user.role !== 'ADMIN') return apiError('E7005', 'دسترسی ادمین لازم است', 403);

    const where = {
      ...(!all && { createdBy: user.id }),
      ...(status && { status }),
      ...(contractType && { contractType }),
    };

    const [items, total] = await Promise.all([
      prisma.contract.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: {
          parties: { include: { members: { include: { identity: true, entity: true } } } },
          property: true,
          financial: true,
          signatures: true,
          commissions: true,
        },
      }),
      prisma.contract.count({ where }),
    ]);

    return apiResponse({
      items,
      total,
      page,
      page_size: pageSize,
    });
  } catch (error) {
    console.error(error);
    return apiError('E_INTERNAL', 'خطای داخلی سرور', 500);
  }
}

