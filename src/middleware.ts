import { NextRequest, NextResponse } from 'next/server';

// Google Ads counts visits to /thank-you. Only expose that URL on the first
// navigation after an accepted submission. Refreshes use the same receipt UI.
export function middleware(request: NextRequest) {
  const hasReceipt = request.nextUrl.pathname === '/thank-you' && request.cookies.has('alameda_confirmation');
  const response = hasReceipt
    ? NextResponse.next()
    : NextResponse.redirect(new URL('/request-received', request.url));
  if (hasReceipt) {
    response.cookies.set('alameda_confirmation', '', { path: '/thank-you', maxAge: 0 });
  }
  response.headers.set('Cache-Control', 'private, no-store');
  return response;
}

export const config = { matcher: '/(thank-you.*)' };
