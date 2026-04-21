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
        
        // Versioning/Locking check:
        const editableStatuses = ['DRAFT', 'AWAITING_COUNTERPARTY_FIX'];
        if (!editableStatuses.includes(contract.status)) {
            return apiError('E7001', 'قرارداد در این وضعیت قابل ویرایش نیست', 409);
        }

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
    switch (step) {
        case 1:
            await prisma.contract.update({
                where: { id: contractId },
                data: {
                    contractType: data.contractType as string,
                    contractSubtype: data.contractSubtype as string | undefined,
                    title: data.title as string | undefined,
                    requiresTrackingCheck: (data.requiresTrackingCheck as boolean) ?? true,
                }
            });
            break;

        case 2: // Sides structure
            if (data.sides && Array.isArray(data.sides)) {
                // Delete existing parties to rebuild (simple approach for draft)
                await prisma.party.deleteMany({ where: { contractId } });
                for (const side of data.sides) {
                    await prisma.party.create({
                        data: {
                            contractId,
                            sideCode: side.sideCode as string,
                            partyType: (side.partyType as string) ?? 'PERSON',
                            sharePercentage: side.sharePercentage ? parseFloat(side.sharePercentage as string) : undefined,
                        }
                    });
                }
            }
            break;

        case 3: // Individual Members
            if (data.members && Array.isArray(data.members)) {
                for (const m of data.members) {
                    // Find or create identity
                    let identity = await prisma.legalIdentity.findUnique({ where: { nationalId: m.nationalId as string } });
                    if (!identity) {
                        identity = await prisma.legalIdentity.create({
                            data: {
                                nationalId: m.nationalId as string,
                                firstName: m.firstName as string,
                                lastName: m.lastName as string,
                                fatherName: m.fatherName as string | undefined,
                                mobile: m.mobile as string,
                                address: (m.address as string) ?? '',
                                postalCode: (m.postalCode as string) ?? '',
                                province: (m.province as string) ?? '',
                                city: (m.city as string) ?? '',
                            }
                        });
                    }
                    
                    // Find the party for this member (this logic depends on how frontend maps them)
                    // For now, assume we find the first party matching the sideCode if provided
                    const party = await prisma.party.findFirst({ 
                        where: { contractId, sideCode: m.sideCode as string | undefined } 
                    });
                    
                    if (party) {
                        await prisma.partyMember.create({
                            data: {
                                partyId: party.id,
                                identityId: identity.id,
                                roleInParty: (m.role as string) ?? 'PRINCIPAL',
                            }
                        });
                    }
                }
            }
            break;

        case 4: // Entities (Legal Entities)
            if (data.entities && Array.isArray(data.entities)) {
                for (const e of data.entities) {
                    let entity = await prisma.legalEntity.findUnique({ where: { nationalEntityId: e.nationalEntityId as string } });
                    if (!entity) {
                        entity = await prisma.legalEntity.create({
                            data: {
                                nationalEntityId: e.nationalEntityId as string,
                                registrationNumber: e.registrationNumber as string,
                                legalName: e.legalName as string,
                                entityType: (e.entityType as string) ?? 'PRIVATE',
                                officialAddress: (e.officialAddress as string) ?? '',
                                postalCode: (e.postalCode as string) ?? '',
                            }
                        });
                    }
                    const party = await prisma.party.findFirst({ 
                        where: { contractId, sideCode: e.sideCode as string | undefined } 
                    });
                    if (party) {
                        await prisma.partyMember.create({
                            data: {
                                partyId: party.id,
                                entityId: entity.id,
                                roleInParty: (e.role as string) ?? 'PRINCIPAL',
                            }
                        });
                    }
                }
            }
            break;

        case 5: // Authorities (Representatives)
            if (data.authority) {
                const a = data.authority as Record<string, unknown>;
                await prisma.authority.create({
                    data: {
                        principalIdentityId: a.principalIdentityId as string | undefined,
                        principalEntityId: a.principalEntityId as string | undefined,
                        representativeIdentityId: a.representativeIdentityId as string, // This is a member ID or identity ID
                        authorityType: a.authorityType as string,
                        documentNumber: a.documentNumber as string,
                        issuedBy: (a.issuedBy as string) ?? 'NOTARY_OFFICE',
                        issuedAt: new Date(a.issuedAt as string),
                        expiresAt: a.expiresAt ? new Date(a.expiresAt as string) : undefined,
                        scope: (a.scope as string) ?? 'FULL',
                    }
                });
            }
            break;

        case 6: // Property
            if (data.property) {
                const p = data.property as Record<string, unknown>;
                const d = {
                    propertyType: p.propertyType as string,
                    usageType: p.usageType as string,
                    province: p.province as string,
                    city: p.city as string,
                    address: p.address as string,
                    postalCode: p.postalCode as string,
                    totalArea: parseFloat(p.totalArea as string) || 0,
                    possessionStatus: (p.possessionStatus as string) ?? 'VACANT',
                    floorNumber: p.floorNumber ? parseInt(p.floorNumber as string) : undefined,
                    unitNumber: p.unitNumber as string | undefined,
                    hasParking: (p.hasParking as boolean) ?? false,
                    hasElevator: (p.hasElevator as boolean) ?? false
                };
                await prisma.property.upsert({
                    where: { contractId },
                    update: d,
                    create: { contractId, ...d }
                });
            }
            break;

        case 7: // Property Document
            if (data.document) {
                const doc = data.document as Record<string, unknown>;
                const d = {
                    documentType: doc.documentType as string,
                    officialDocNumber: doc.officialDocNumber as string | undefined,
                    mainPlaque: doc.mainPlaque as string | undefined,
                    ownerNameOnDocument: doc.ownerNameOnDocument as string | undefined,
                    restrictionType: doc.restrictionType as string | undefined,
                };
                await prisma.propertyDocument.upsert({
                    where: { contractId },
                    update: d,
                    create: { contractId, ...d }
                });
            }
            break;

        case 8: // Financial
            if (data.financial) {
                const f = data.financial as Record<string, unknown>;
                const d = {
                    totalAmount: parseFloat(f.totalAmount as string) || 0,
                    currency: (f.currency as string) ?? 'RIAL',
                    paymentType: (f.paymentType as string) ?? 'CASH',
                    settlementMode: (f.settlementMode as string) ?? 'IMMEDIATE',
                    depositAmount: f.depositAmount ? parseFloat(f.depositAmount as string) : undefined,
                    monthlyRentAmount: f.monthlyRentAmount ? parseFloat(f.monthlyRentAmount as string) : undefined
                };
                await prisma.contractFinancial.upsert({
                    where: { contractId },
                    update: d,
                    create: { contractId, ...d }
                });
            }
            break;

        case 9: // Dates
            if (data.dates) {
                const dates = data.dates as Record<string, unknown>;
                await prisma.contract.update({
                    where: { id: contractId },
                    data: {
                        effectiveStartDate: dates.effectiveStartDate ? new Date(dates.effectiveStartDate as string) : undefined,
                        effectiveEndDate: dates.effectiveEndDate ? new Date(dates.effectiveEndDate as string) : undefined,
                        officeAppointmentDate: dates.officeAppointmentDate ? new Date(dates.officeAppointmentDate as string) : undefined,
                    }
                });
            }
            break;

        case 10: // Clauses
            if (data.clauses && Array.isArray(data.clauses)) {
                // Update the contract with selected clauses
                // This could be a JSON field or a separate table.
                // For now, let's assume we store them in a way that the template engine can read.
                await prisma.contract.update({
                    where: { id: contractId },
                    data: {
                        templateId: data.clauses.join(','), // Simple storage for demo
                    }
                });
            }
            break;

        case 11: // Conditions
            if (data.condition) {
                const c = data.condition as Record<string, unknown>;
                await prisma.conditionalRequirement.create({
                    data: {
                        contractId,
                        conditionType: c.conditionType as string,
                        description: c.description as string,
                        expectedSatisfactionDate: c.expectedDate ? new Date(c.expectedDate as string) : undefined,
                        conditionTiming: (c.timing as string) ?? 'BEFORE_SIGNATURE',
                        evidenceDocumentIds: '',
                    }
                });
            }
            break;

        case 12: // Cheques
            if (data.cheques && Array.isArray(data.cheques)) {
                for (const chq of data.cheques) {
                    await prisma.chequeRecord.create({
                        data: {
                            contractId,
                            partyMemberId: chq.partyMemberId as string, // Should be passed from UI
                            chequeNumber: chq.chequeNumber as string,
                            bankName: chq.bankName as string,
                            accountNumber: chq.accountNumber as string,
                            amount: parseFloat(chq.amount as string) || 0,
                            dueDate: new Date(chq.dueDate as string),
                            issuanceDate: chq.issuanceDate ? new Date(chq.issuanceDate as string) : new Date(),
                            chequeType: (chq.chequeType as string) ?? 'GUARANTEE',
                            chequePurpose: (chq.purpose as string) ?? 'RENT_PAYMENT',
                        }
                    });
                }
            }
            break;
    }
}
