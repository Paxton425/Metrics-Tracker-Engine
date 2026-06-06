import 'server-only';
import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

export async function proxy(request) {
  // Read the secure NextAuth JWT cookie straight from the request headers
  const token = await getToken({ 
    req: request, 
    secret: process.env.NEXTAUTH_SECRET 
  });

  const { pathname } = request.nextUrl;

  // If they don't have a valid active session token, bounce them to /login
  if (!token) {
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  // Session exists; let the request pass through to your pages seamlessly
  return NextResponse.next();
}

// Explicitly outline your target matcher config rules
export const config = {
  matcher: [
    /*
     * Match all request paths except for:
     * - api/auth (NextAuth background handlers)
     * - login (Your unauthenticated landing view)
     * - _next/static & _next/image (System styling/assets)
     * - favicon.ico (Site icon)
     */
    "/((?!api\/auth|login|_next\/static|_next\/image|favicon.ico).*)",
  ],
};