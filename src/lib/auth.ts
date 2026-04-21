import { NextRequest } from 'next/server';
import crypto from 'node:crypto';
import { prisma } from './prisma';

export interface AuthUser {
    id: string;
    mobile: string;
    kycLevel: number;
    role: string;
}

export function createToken(userId: string): string {
    const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
    const payload = Buffer.from(
        JSON.stringify({ userId, iat: Math.floor(Date.now() / 1000), exp: Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60 })
    ).toString('base64url');
    const signature = sign(`${header}.${payload}`);
    return `${header}.${payload}.${signature}`;
}

export function verifyToken(token: string): { userId: string } | null {
    try {
        const [header, payload, signature] = token.split('.');
        if (!header || !payload || !signature) return null;
        if (sign(`${header}.${payload}`) !== signature) return null;

        const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString());
        if (!parsed?.exp || parsed.exp < Math.floor(Date.now() / 1000)) return null;
        if (!parsed?.userId) return null;
        return { userId: parsed.userId };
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
        select: { id: true, mobile: true, kycLevel: true, role: true, isActive: true },
    });

    if (!user || !user.isActive) return null;
    return { id: user.id, mobile: user.mobile, kycLevel: user.kycLevel, role: user.role };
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

function sign(input: string): string {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        throw new Error('JWT_SECRET is not configured');
    }
    return crypto.createHmac('sha256', secret).update(input).digest('base64url');
}
