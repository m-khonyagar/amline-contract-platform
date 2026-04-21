import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthUser, apiResponse, apiError } from '@/lib/auth';
import { generateContractText } from '@/engine/template';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ contractId: string }> }
) {
  try {
    const user = await getAuthUser(req);
    if (!user) return apiError('E5001', 'احراز هویت الزامی است', 401);

    const { contractId } = await params;
    const contract = await prisma.contract.findUnique({
      where: { id: contractId },
      select: { id: true, createdBy: true }
    });

    if (!contract) return apiError('E8001', 'قرارداد یافت نشد', 404);
    if (contract.createdBy !== user.id) return apiError('E7005', 'دسترسی ممنوع است', 403);

    const content = await generateContractText(contractId);

    // Simplified HTML preview using the generated content
    const html = `
      <!DOCTYPE html>
      <html lang="fa" dir="rtl">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
        <link href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
        <title>پیش‌نمایش قرارداد</title>
      </head>
      <body style="margin:0;background:#f8fafc;">
      <div style="font-family: 'Vazirmatn', Tahoma, sans-serif; direction: rtl; padding: 40px; line-height: 1.8; max-width: 800px; margin: 0 auto; background: white; box-shadow: 0 0 10px rgba(0,0,0,0.1);">
        <div style="white-space: pre-wrap;">${content}</div>
        
        <div style="margin-top: 50px; border-top: 2px solid #eee; padding-top: 20px; text-align: center; color: #999; font-size: 0.8em;">
          این یک نسخه پیش‌نویس غیررسمی است و فاقد اعتبار قانونی می‌باشد.
          <br />
          تولید شده توسط پلتفرم قرارداد املاین - ${new Date().toLocaleDateString('fa-IR')}
        </div>
      </div>
      </body>
      </html>
    `;

    return new Response(html, {
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    });
  } catch (error) {
    console.error('Preview error:', error);
    return apiError('E_INTERNAL', 'خطای داخلی سرور', 500);
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ contractId: string }> }
) {
  return GET(req, context);
}
