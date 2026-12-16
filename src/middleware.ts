import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

// The one host the site should be indexed under, taken from
// NEXT_PUBLIC_SITE_URL (for example www.lamithemigrantceo.uk).
const canonicalHost = (() => {
  try {
    return process.env.NEXT_PUBLIC_SITE_URL
      ? new URL(process.env.NEXT_PUBLIC_SITE_URL).host
      : null;
  } catch {
    return null;
  }
})();

export async function middleware(request: NextRequest) {
  // Send the bare domain to the www address (or the other way round) with a
  // permanent redirect, so Google sees one copy of each page. Only the exact
  // www/non-www twin of the canonical host is redirected, so Vercel preview
  // URLs and localhost are left alone.
  const host = request.headers.get("host");
  if (canonicalHost && host && host !== canonicalHost) {
    const twin = canonicalHost.startsWith("www.")
      ? canonicalHost.slice(4)
      : `www.${canonicalHost}`;
    if (host === twin) {
      const url = request.nextUrl.clone();
      url.host = canonicalHost;
      url.protocol = "https:";
      url.port = "";
      return NextResponse.redirect(url, 308);
    }
  }
  return await updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Run on every path except static assets and image files, so the auth
     * session stays fresh and /admin + /my are guarded.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
