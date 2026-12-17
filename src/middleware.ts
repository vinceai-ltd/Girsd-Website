import { NextRequest, NextResponse } from "next/server";

const SUBDOMAIN_ROUTES: Record<string, string> = {
  conferences: "/events/conferences",
  academy: "/courses",
  awards: "/awards",
  membership: "/membership",
  workshops: "/events/workshops",
  partners: "/partner",
};

export function middleware(req: NextRequest) {
  const host = (req.headers.get("host") || "").split(":")[0].toLowerCase();
  const pathname = req.nextUrl.pathname;

  // Allow Next.js internals, API routes, and static assets on all subdomains
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // Match subdomain on globalrsd.co.uk or *.localhost (including www.<sub.>.*)
  const rawSub = host.endsWith(".globalrsd.co.uk")
    ? host.replace(".globalrsd.co.uk", "")
    : host.endsWith(".localhost")
      ? host.replace(".localhost", "")
      : "";
  const subdomain = rawSub.startsWith("www.") ? rawSub.slice(4) : rawSub;

  const targetBase = SUBDOMAIN_ROUTES[subdomain];
  if (targetBase) {
    if (pathname === targetBase || pathname.startsWith(`${targetBase}/`)) {
      return NextResponse.next();
    }
    const url = req.nextUrl.clone();
    url.pathname = pathname === "/" ? targetBase : `${targetBase}${pathname}`;
    return NextResponse.rewrite(url);
  }

  // Main domain: no restrictions
  return NextResponse.next();
}

export const config = {
  matcher: ["/:path*"],
};
