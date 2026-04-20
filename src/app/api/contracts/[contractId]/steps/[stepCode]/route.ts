import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthUser, apiResponse, apiError } from '@/lib/auth';
import { validateWizardStep } from '@/lib/validation';

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ contractId: string; stepCode: string }> }) {
    try {
        const user = await getAuthUser(req);
        if (!user) return apiError('E5001', 'احراز هویت الزامی است', 401);
        const { contractId, stepCode } = await params;
        const step = parseInt(stepCode);
        if (isNaN(step) || step < 1 || step > 17) return apiError('E_INVALID', 'شماره مرحله نامعتبر است', 400);
        const contract = await prisma.contract.findUnique({ where: { id: contractId }, select: { id: true, createdBy: true, status: true } });
        if (!contract) return apiError('E8001', 'قرارداد یافت نشد', 404);
        if (contract.createdBy !== user.id) return apiError('E7005', 'دسترسی ممنوع است', 403);
        if (!['DRAFT', 'AWAITING_COUNTERPARTY_FIX'].includes(contract.status)) return apiError('E7001', 'قرارداد در وضعیت فعلی قابل ویرایش نیست', 409);
        const { data } = await req.json();
        const validation = validateWizardStep(step, data);
        if (!validation.valid) return apiError('E_VALIDATION', 'خطای اعتبارسنجی', 400, { errors: validation.errors });
        await saveStepData(contractId, step, data);
        await prisma.auditLog.create({ data: { contractId, userId: user.id, action: `STEP_${step}_SAVED`, ip: req.headers.get('x-forwarded-for') ?? undefined } });
        return apiResponse({ step, saved_at: new Date().toISOString() });
    } catch (e) {
        console.error(e);
        return apiError('E_INTERNAL', 'خطای داخلی سرور', 500);
    }
}

async function saveStepData(contractId: string, step: number, data: Record<string, unknown>) {
    if (step === 1) {
        await prisma.contract.update({ where: { id: contractId }, data: { contractType: data.contractType as string, contractSubtype: data.contractSubtype as string | undefined, title: data.title as string | undefined } });
    } else if (step === 6 && data.property) {
        const p = data.property as Record<string, unknown>;
        const exists = await prisma.property.findUnique({ where: { contractId } });
        const d = { propertyType: p.propertyType as string, usageType: p.usageType as string, province: p.province as string, city: p.city as string, address: p.address as string, postalCode: p.postalCode as string, totalArea: parseFloat(p.totalArea as string) || 0, possessionStatus: (p.possessionStatus as string) ?? 'VACANT', floorNumber: p.floorNumber ? parseInt(p.floorNumber as string) : undefined, unitNumber: p.unitNumber as string | undefined, hasParking: (p.hasParking as boolean) ?? false, hasElevator: (p.hasElevator as boolean) ?? false };
        if (exists) await prisma.property.update({ where: { contractId }, data: d });
        else await prisma.property.create({ data: { contractId, ...d } });
    } else if (step === 8 && data.financial) {
        const f = data.financial as Record<string, unknown>;
        const exists = await prisma.contractFinancial.findUnique({ where: { contractId } });
        const d = { totalAmount: parseFloat(f.totalAmount as string) || 0, currency: (f.currency as string) ?? 'RIAL', paymentType: (f.paymentType as string) ?? 'CASH', settlementMode: (f.settlementMode as string) ?? 'IMMEDIATE', depositAmount: f.depositAmount ? parseFloat(f.depositAmount as string) : undefined, monthlyRentAmount: f.monthlyRentAmount ? parseFloat(f.monthlyRentAmount as string) : undefined };
        if (exists) await prisma.contractFinancial.update({ where: { contractId }, data: d });
        else await prisma.contractFinancial.create({ data: { contractId, ...d } });
    } else if (step === 9 && data.dates) {
        const dates = data.dates as Record<string, unknown>;
        await prisma.contract.update({ where: { id: contractId }, data: { effectiveStartDate: dates.effectiveStartDate ? new Date(dates.effectiveStartDate as string) : undefined, effectiveEndDate: dates.effectiveEndDate ? new Date(dates.effectiveEndDate as string) : undefined } });
    }
}
