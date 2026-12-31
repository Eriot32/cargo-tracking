import { NextRequest, NextResponse } from 'next/server';
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  getClearCookieOptions,
  getSessionCookieOptions,
  isAdminRequest,
  verifyAdminPassword,
} from '../../../../lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const authenticated = isAdminRequest(req);
  return NextResponse.json(
    { authenticated },
    {
      status: 200,
      headers: { 'Cache-Control': 'no-store' },
    }
  );
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!verifyAdminPassword(password)) {
      return NextResponse.json(
        { error: 'Invalid password' },
        { status: 401, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const token = createAdminSessionToken();
    const res = NextResponse.json(
      { ok: true, authenticated: true },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
    res.cookies.set(ADMIN_COOKIE_NAME, token, getSessionCookieOptions());
    return res;
  } catch (err) {
    console.error('POST /api/admin/auth error:', err);
    return NextResponse.json(
      { error: 'Authentication failed' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}

export async function DELETE() {
  const res = NextResponse.json(
    { ok: true, authenticated: false },
    { status: 200, headers: { 'Cache-Control': 'no-store' } }
  );
  res.cookies.set(ADMIN_COOKIE_NAME, '', getClearCookieOptions());
  return res;
}
