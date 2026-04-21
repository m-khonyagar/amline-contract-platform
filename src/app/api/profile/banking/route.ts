import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiError, apiResponse, getAuthUser } from '@/lib/auth';

type BankingPayload = {
  accountHolder?: string;
  bankName?: string;
  cardNumber?: string;
  iban?: string;
};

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

    const banking = await prisma.userBankingProfile.findUnique({
      where: { userId: user.id },
    });

    return apiResponse({
      accountHolder: banking?.accountHolder ?? '',
      bankName: banking?.bankName ?? '',
      cardNumber: banking?.cardNumber ?? '',
      iban: banking?.iban ?? '',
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

    const payload = (await req.json()) as BankingPayload;
    const cardNumber = normalizeCardNumber(payload.cardNumber);
    const iban = normalizeIban(payload.iban);

    if (payload.cardNumber && !cardNumber) {
      return apiError('E_INVALID', 'شماره کارت باید ۱۶ رقم باشد', 400);
    }
    if (payload.iban && !iban) {
      return apiError('E_INVALID', 'شماره شبا باید با IR شروع شود و ۲۴ رقم باشد', 400);
    }

    const banking = await prisma.userBankingProfile.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        accountHolder: payload.accountHolder?.trim() || null,
        bankName: payload.bankName?.trim() || null,
        cardNumber: cardNumber || null,
        iban: iban || null,
      },
      update: {
        accountHolder: payload.accountHolder?.trim() || null,
        bankName: payload.bankName?.trim() || null,
        cardNumber: cardNumber || null,
        iban: iban || null,
      },
    });

    return apiResponse({
      accountHolder: banking.accountHolder ?? '',
      bankName: banking.bankName ?? '',
      cardNumber: banking.cardNumber ?? '',
      iban: banking.iban ?? '',
    });
  } catch (error) {
    console.error(error);
    return apiError('E_INTERNAL', 'خطای داخلی سرور', 500);
  }
}
