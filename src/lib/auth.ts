import { NextRequest } from 'next/server';
import { prisma } from './prisma';

export interface AuthUser {
    id: string;
    mobile: string;
    kycLevel: number;
}

export function createToken(userId: string): string {
    const payload = { userId, iat: Date.now(), exp: Date.now() + 7 * 24 * 60 * 60 * 1000 };
    return Buffer.from(JSON.stringify(payload)).toString('base64url');
}

export function verifyToken(token: string): { userId: string } | null {
    try {
        const payload = JSON.parse(Buffer.from(token, 'base64url').toString());
        if (payload.exp < Date.now()) return null;
        return { userId: payload.userId };
    } catch {
        return null;
    }
}

export async function getAuthUser(req: NextRequest): Promise<AuthUser | null> {
    const authHeader = req.headers.get('authorization');
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) return null;

    const decoded = verifyToken(token);
    if (!decoded) return null;

    const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        select: { id: true, mobile: true, kycLevel: true, isActive: true },
    });

    if (!user || !user.isActive) return null;
    return { id: user.id, mobile: user.mobile, kycLevel: user.kycLevel };
}

export function apiResponse<T>(data: T, status = 200) {
    return Response.json(data, { status });
}

export function apiError(code: string, message: string, status: number, details?: object) {
    return Response.json(
        { error: { code, message, ...(details && { details }) } },
        { status }
    );
}
