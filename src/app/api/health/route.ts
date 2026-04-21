import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
    try {
        const startedAt = Date.now();
        await prisma.$queryRaw`SELECT 1`;
        const durationMs = Date.now() - startedAt;
        return Response.json({
            status: 'ok',
            timestamp: new Date().toISOString(),
            database: 'connected',
            readiness: 'ready',
            version: '1.0.0',
            checks: {
                db_ping_ms: durationMs,
                env: {
                    hasJwtSecret: Boolean(process.env.JWT_SECRET),
                    hasDatabaseUrl: Boolean(process.env.DATABASE_URL),
                },
            },
        });
    } catch (e) {
        return Response.json(
            { status: 'error', readiness: 'not_ready', database: 'disconnected', error: String(e) },
            { status: 503 }
        );
    }
}
