import { NextRequest } from 'next/server';
import { getAuthUser, apiResponse, apiError } from '@/lib/auth';
import path from 'node:path';
import { mkdir, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';

export async function POST(req: NextRequest) {
  try {
    const user = await getAuthUser(req);
    if (!user) return apiError('E5001', 'احراز هویت الزامی است', 401);

    const formData = await req.formData();
    const file = formData.get('file') as File;
    const type = formData.get('type') as string; // e.g., 'ID_CARD', 'PROPERTY_DOC'

    if (!file) {
      return apiError('E_INVALID', 'فایلی ارسال نشده است', 400);
    }

    const safeType = type || 'misc';
    const extension = file.name.includes('.') ? file.name.slice(file.name.lastIndexOf('.')) : '';
    const fileName = `${Date.now()}-${randomUUID()}${extension}`;
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', safeType);
    await mkdir(uploadDir, { recursive: true });
    const filePath = path.join(uploadDir, fileName);
    const bytes = await file.arrayBuffer();
    await writeFile(filePath, Buffer.from(bytes));

    console.log(`[UPLOAD] File ${file.name} uploaded by user ${user.id} as ${type}`);

    return apiResponse({ 
      url: `/uploads/${safeType}/${fileName}`,
      name: file.name,
      size: file.size,
      type: file.type 
    });
  } catch (error) {
    console.error('Upload error:', error);
    return apiError('E_INTERNAL', 'خطای داخلی سرور', 500);
  }
}
