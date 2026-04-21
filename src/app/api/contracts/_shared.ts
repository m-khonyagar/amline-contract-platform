import type { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiError } from '@/lib/auth';

export async function getOwnedContractOrError(req: NextRequest, contractId: string, userId: string) {
  const contract = await prisma.contract.findUnique({
    where: { id: contractId },
    include: {
      parties: { include: { members: true } },
      versions: { orderBy: { version: 'desc' }, take: 1 },
      financial: true,
      commissions: true,
      signatures: true,
    },
  });

  if (!contract) {
    return { error: apiError('E8001', 'قرارداد یافت نشد', 404) };
  }
  if (contract.createdBy !== userId) {
    return { error: apiError('E7005', 'دسترسی ممنوع است', 403) };
  }
  return { contract };
}

export async function writeAudit(contractId: string, userId: string, action: string, req: NextRequest, details?: string) {
  await prisma.auditLog.create({
    data: {
      contractId,
      userId,
      action,
      details,
      ip: req.headers.get('x-forwarded-for') ?? req.headers.get('remote-addr') ?? undefined,
      userAgent: req.headers.get('user-agent') ?? undefined,
    },
  });
}

export async function ensureContractVersion(contractId: string) {
  const existing = await prisma.contractVersion.findFirst({
    where: { contractId },
    orderBy: { version: 'desc' },
  });
  if (existing) return existing;
  return prisma.contractVersion.create({
    data: { contractId, version: 1, isLocked: false },
  });
}

export async function ensureIdentity(payload: {
  national_id?: string;
  first_name?: string;
  last_name?: string;
  mobile?: string;
  address?: string;
  postal_code?: string;
  province?: string;
  city?: string;
}) {
  const nationalId = payload.national_id || `AUTO${Date.now()}${Math.floor(Math.random() * 1000)}`;
  const mobile = payload.mobile || `09${Math.floor(100000000 + Math.random() * 899999999)}`;

  const existing = await prisma.legalIdentity.findFirst({
    where: {
      OR: [{ nationalId }, { mobile }],
    },
  });
  if (existing) return existing;

  return prisma.legalIdentity.create({
    data: {
      nationalId,
      firstName: payload.first_name || 'نام',
      lastName: payload.last_name || 'نام‌خانوادگی',
      mobile,
      address: payload.address || 'ثبت نشده',
      postalCode: payload.postal_code || '0000000000',
      province: payload.province || 'ثبت نشده',
      city: payload.city || 'ثبت نشده',
    },
  });
}

