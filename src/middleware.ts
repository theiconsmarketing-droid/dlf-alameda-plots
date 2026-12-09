import { NextRequest, NextResponse } from 'next/server';

const CANONICAL_HOST = 'alamedaplotsbydlf.in';

export function middleware(request: NextRequest) {
  const rawHost = (
    request.headers.get('x-forwarded-host') ||
    request.headers.get('host') ||
    request.nextUrl.hostname
  )
    .split(',')[0]
    .trim()
    .split(':')[0]
    .toLowerCase();

  if (rawHost === `www.${CANONICAL_HOST}`) {
    const target = new URL(
      `${request.nextUrl.pathname}${request.nextUrl.search}`,
      `https://${CANONICAL_HOST}`
    );
    return NextResponse.redirect(target, 308);
  }

  // Google Ads counts visits to /thank-you. Only expose that URL on the first
  // navigation after an accepted submission. Refreshes use the same receipt UI.
  if (request.nextUrl.pathname.startsWith('/thank-you')) {
    const hasReceipt =
      request.nextUrl.pathname === '/thank-you' &&
      request.cookies.has('alameda_confirmation');
    const fallbackOrigin =
      rawHost === CANONICAL_HOST ? `https://${CANONICAL_HOST}` : request.url;
    const response = hasReceipt
      ? NextResponse.next()
      : NextResponse.redirect(new URL('/request-received', fallbackOrigin));
    if (hasReceipt) {
      response.cookies.set('alameda_confirmation', '', { path: '/thank-you', maxAge: 0 });
    }
    response.headers.set('Cache-Control', 'private, no-store');
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!api/|_next/static|_next/image|assets/|favicon\\.ico|robots\\.txt|sitemap\\.xml|llms\\.txt).*)',
  ],
};
