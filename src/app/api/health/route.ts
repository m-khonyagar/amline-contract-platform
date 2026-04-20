import { prisma } from '@/lib/prisma';

export async function GET() {
    try {
        await prisma.$queryRaw`SELECT 1`;
        return Response.json({ status: 'ok', timestamp: new Date().toISOString(), database: 'connected', version: '1.0.0' });
    } catch (e) {
        return Response.json({ status: 'error', database: 'disconnected', error: String(e) }, { status: 503 });
    }
}
