import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthUser, apiResponse, apiError } from '@/lib/auth';
import { aiCodexService } from '@/services/aiCodex';
import { generateContractText } from '@/engine/template';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ contractId: string }> }
) {
  try {
    const user = await getAuthUser(req);
    if (!user) return apiError('E5001', 'احراز هویت الزامی است', 401);

    const { contractId } = await params;
    const contract = await prisma.contract.findUnique({
      where: { id: contractId },
      select: { id: true, contractType: true, createdBy: true }
    });

    if (!contract) return apiError('E8001', 'قرارداد یافت نشد', 404);

    // Generate full text to analyze
    const content = await generateContractText(contractId);
    
    // Call AI service
    const analysis = await aiCodexService.analyzeContract(content, contract.contractType);

    return apiResponse({ 
      contractId,
      analysis,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('AI analysis error:', error);
    return apiError('E_INTERNAL', 'خطای داخلی سرور در تحلیل هوشمند', 500);
  }
}
