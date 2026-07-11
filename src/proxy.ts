import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { decrypt } from "@/lib/auth";

const userAuthRoutes = ["/login", "/register"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const sessionToken = request.cookies.get("session")?.value;
  const session = sessionToken ? await decrypt(sessionToken) : null;

  const isUserAuthRoute = userAuthRoutes.includes(pathname);
  const isAdminRoute = pathname.startsWith("/admin");
  const isAdminLoginRoute = pathname === "/admin/login";

  // 1. Si no hay sesión activa
  if (!session) {
    if (isAdminRoute) {
      if (isAdminLoginRoute) {
        return NextResponse.next();
      }
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
    
    if (!isUserAuthRoute) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    
    return NextResponse.next();
  }

  // 2. Si hay sesión activa
  // Si está logueado como admin
  if (session.role === "admin") {
    if (isUserAuthRoute || isAdminLoginRoute) {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
    return NextResponse.next();
  }

  // Si está logueado como user (reciclador)
  if (session.role === "user") {
    if (isAdminRoute) {
      return NextResponse.redirect(new URL("/", request.url));
    }
    if (isUserAuthRoute) {
      return NextResponse.redirect(new URL("/", request.url));
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - next.svg, vercel.svg (default SVG icons)
     */
    "/((?!api|_next/static|_next/image|favicon.ico|next.svg|vercel.svg).*)",
  ],
};
