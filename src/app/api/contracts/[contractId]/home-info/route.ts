import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { apiError, apiResponse, getAuthUser } from '@/lib/auth';
import { getOwnedContractOrError, writeAudit } from '@/app/api/contracts/_shared';

export async function POST(req: NextRequest, { params }: { params: Promise<{ contractId: string }> }) {
  try {
    const user = await getAuthUser(req);
    if (!user) return apiError('E5001', 'احراز هویت الزامی است', 401);
    const { contractId } = await params;
    const owned = await getOwnedContractOrError(req, contractId, user.id);
    if (owned.error) return owned.error;

    const body = await req.json();
    const property = await prisma.property.upsert({
      where: { contractId },
      update: {
        propertyType: body.property_type || 'APARTMENT',
        usageType: body.usage_type || 'RESIDENTIAL',
        province: body.province || 'ثبت نشده',
        city: body.city || 'ثبت نشده',
        district: body.district,
        address: body.address || 'ثبت نشده',
        postalCode: body.postal_code || '0000000000',
        totalArea: Number(body.total_area ?? 0),
        usefulArea: body.useful_area != null ? Number(body.useful_area) : null,
        commonArea: body.common_area != null ? Number(body.common_area) : null,
        possessionStatus: body.possession_status || 'READY',
        floorNumber: body.floor_number != null ? Number(body.floor_number) : null,
        unitNumber: body.unit_number,
        hasParking: Boolean(body.has_parking),
        hasStorage: Boolean(body.has_storage),
        hasElevator: Boolean(body.has_elevator),
        description: body.description,
      },
      create: {
        contractId,
        propertyType: body.property_type || 'APARTMENT',
        usageType: body.usage_type || 'RESIDENTIAL',
        province: body.province || 'ثبت نشده',
        city: body.city || 'ثبت نشده',
        district: body.district,
        address: body.address || 'ثبت نشده',
        postalCode: body.postal_code || '0000000000',
        totalArea: Number(body.total_area ?? 0),
        usefulArea: body.useful_area != null ? Number(body.useful_area) : null,
        commonArea: body.common_area != null ? Number(body.common_area) : null,
        possessionStatus: body.possession_status || 'READY',
        floorNumber: body.floor_number != null ? Number(body.floor_number) : null,
        unitNumber: body.unit_number,
        hasParking: Boolean(body.has_parking),
        hasStorage: Boolean(body.has_storage),
        hasElevator: Boolean(body.has_elevator),
        description: body.description,
      },
    });

    await writeAudit(contractId, user.id, 'HOME_INFO_SAVED', req);
    return apiResponse({ property });
  } catch (error) {
    console.error(error);
    return apiError('E_INTERNAL', 'خطای داخلی سرور', 500);
  }
}

