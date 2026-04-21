import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiError, apiResponse, getAuthUser } from '@/lib/auth';

type ProfilePayload = {
  firstName?: string;
  lastName?: string;
  fatherName?: string;
  birthDate?: string;
  nationalId?: string;
  email?: string;
  alternateMobile?: string;
  address?: string;
  postalCode?: string;
  province?: string;
  city?: string;
  bankAccountName?: string;
  bankName?: string;
  cardNumber?: string;
  iban?: string;
};

function normalizeNationalId(value?: string): string | undefined {
  if (!value) return undefined;
  const digits = value.replace(/[^\d]/g, '');
  return digits.length === 10 ? digits : undefined;
}

function normalizePostalCode(value?: string): string | undefined {
  if (!value) return undefined;
  const digits = value.replace(/[^\d]/g, '');
  return digits.length === 10 ? digits : undefined;
}

function normalizeCardNumber(value?: string): string | undefined {
  if (!value) return undefined;
  const digits = value.replace(/[^\d]/g, '');
  return digits.length === 16 ? digits : undefined;
}

function normalizeIban(value?: string): string | undefined {
  if (!value) return undefined;
  const clean = value.replace(/\s+/g, '').toUpperCase();
  if (!clean.startsWith('IR')) return undefined;
  const digits = clean.slice(2).replace(/[^\d]/g, '');
  return digits.length === 24 ? `IR${digits}` : undefined;
}

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthUser(req);
    if (!user) return apiError('E5001', 'احراز هویت الزامی است', 401);

    const dbUser = await prisma.user.findUnique({
      where: { id: user.id },
      include: { identity: true, bankingProfile: true },
    });
    if (!dbUser) return apiError('E404', 'کاربر یافت نشد', 404);

    return apiResponse({
      firstName: dbUser.identity?.firstName ?? '',
      lastName: dbUser.identity?.lastName ?? '',
      fatherName: dbUser.identity?.fatherName ?? '',
      birthDate: dbUser.identity?.birthDate?.toISOString() ?? '',
      mobile: dbUser.mobile,
      nationalId: dbUser.identity?.nationalId ?? '',
      email: dbUser.email ?? '',
      alternateMobile: dbUser.identity?.alternateMobile ?? '',
      address: dbUser.identity?.address ?? '',
      postalCode: dbUser.identity?.postalCode ?? '',
      province: dbUser.identity?.province ?? '',
      city: dbUser.identity?.city ?? '',
      competencyStatus: dbUser.identity?.competencyStatus ?? 'FULLY_COMPETENT',
      shahkarVerified: dbUser.identity?.shahkarVerified ?? false,
      bankAccountName: dbUser.bankingProfile?.accountHolder ?? '',
      bankName: dbUser.bankingProfile?.bankName ?? '',
      cardNumber: dbUser.bankingProfile?.cardNumber ?? '',
      iban: dbUser.bankingProfile?.iban ?? '',
      kycLevel: dbUser.kycLevel,
      role: dbUser.role,
    });
  } catch (error) {
    console.error(error);
    return apiError('E_INTERNAL', 'خطای داخلی سرور', 500);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const user = await getAuthUser(req);
    if (!user) return apiError('E5001', 'احراز هویت الزامی است', 401);

    const payload = (await req.json()) as ProfilePayload;
    const nationalId = normalizeNationalId(payload.nationalId);
    const postalCode = normalizePostalCode(payload.postalCode);
    const cardNumber = normalizeCardNumber(payload.cardNumber);
    const iban = normalizeIban(payload.iban);
    if (payload.nationalId && !nationalId) {
      return apiError('E_INVALID', 'کد ملی باید ۱۰ رقم باشد', 400);
    }
    if (payload.postalCode && !postalCode) {
      return apiError('E_INVALID', 'کد پستی باید ۱۰ رقم باشد', 400);
    }
    if (payload.cardNumber && !cardNumber) {
      return apiError('E_INVALID', 'شماره کارت باید ۱۶ رقم باشد', 400);
    }
    if (payload.iban && !iban) {
      return apiError('E_INVALID', 'شماره شبا باید با IR شروع شود و ۲۴ رقم باشد', 400);
    }

    const current = await prisma.user.findUnique({
      where: { id: user.id },
      include: { identity: true },
    });
    if (!current) return apiError('E404', 'کاربر یافت نشد', 404);

    if (nationalId && current.identity?.nationalId && current.identity.nationalId !== nationalId) {
      const existing = await prisma.legalIdentity.findUnique({ where: { nationalId } });
      if (existing) {
        return apiError('E_CONFLICT', 'این کد ملی قبلا ثبت شده است', 409);
      }
    }

    const firstName = payload.firstName?.trim() || current.identity?.firstName || 'کاربر';
    const lastName = payload.lastName?.trim() || current.identity?.lastName || 'املاین';

    let identityId = current.identityId;
    if (identityId) {
      await prisma.legalIdentity.update({
        where: { id: identityId },
        data: {
          firstName,
          lastName,
          fatherName: payload.fatherName?.trim() || current.identity?.fatherName || null,
          birthDate: payload.birthDate ? new Date(payload.birthDate) : current.identity?.birthDate || null,
          nationalId: nationalId ?? current.identity?.nationalId ?? `${Date.now()}`.slice(-10),
          mobile: current.mobile,
          alternateMobile: payload.alternateMobile?.trim() || null,
          address: payload.address?.trim() || current.identity?.address || 'نامشخص',
          postalCode: postalCode ?? current.identity?.postalCode ?? '0000000000',
          province: payload.province?.trim() || current.identity?.province || 'نامشخص',
          city: payload.city?.trim() || current.identity?.city || 'نامشخص',
        },
      });
    } else {
      const created = await prisma.legalIdentity.create({
        data: {
          nationalId: nationalId ?? `${Date.now()}`.slice(-10),
          firstName,
          lastName,
          fatherName: payload.fatherName?.trim() || null,
          birthDate: payload.birthDate ? new Date(payload.birthDate) : null,
          mobile: current.mobile,
          address: 'نامشخص',
          postalCode: postalCode ?? '0000000000',
          province: payload.province?.trim() || 'نامشخص',
          city: payload.city?.trim() || 'نامشخص',
          alternateMobile: payload.alternateMobile?.trim() || null,
        },
      });
      identityId = created.id;
    }

    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        identityId,
        email: payload.email?.trim() || null,
      },
      include: { identity: true },
    });

    await prisma.userBankingProfile.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        accountHolder: payload.bankAccountName?.trim() || null,
        bankName: payload.bankName?.trim() || null,
        cardNumber: cardNumber || null,
        iban: iban || null,
      },
      update: {
        accountHolder: payload.bankAccountName?.trim() || null,
        bankName: payload.bankName?.trim() || null,
        cardNumber: cardNumber || null,
        iban: iban || null,
      },
    });

    return apiResponse({
      firstName: updatedUser.identity?.firstName ?? '',
      lastName: updatedUser.identity?.lastName ?? '',
      fatherName: updatedUser.identity?.fatherName ?? '',
      birthDate: updatedUser.identity?.birthDate?.toISOString() ?? '',
      mobile: updatedUser.mobile,
      nationalId: updatedUser.identity?.nationalId ?? '',
      email: updatedUser.email ?? '',
      alternateMobile: updatedUser.identity?.alternateMobile ?? '',
      address: updatedUser.identity?.address ?? '',
      postalCode: updatedUser.identity?.postalCode ?? '',
      province: updatedUser.identity?.province ?? '',
      city: updatedUser.identity?.city ?? '',
      competencyStatus: updatedUser.identity?.competencyStatus ?? 'FULLY_COMPETENT',
      shahkarVerified: updatedUser.identity?.shahkarVerified ?? false,
      bankAccountName: payload.bankAccountName?.trim() || '',
      bankName: payload.bankName?.trim() || '',
      cardNumber: cardNumber ?? '',
      iban: iban ?? '',
      kycLevel: updatedUser.kycLevel,
      role: updatedUser.role,
    });
  } catch (error) {
    console.error(error);
    return apiError('E_INTERNAL', 'خطای داخلی سرور', 500);
  }
}
