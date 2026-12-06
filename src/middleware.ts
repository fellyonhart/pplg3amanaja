import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

// Semua halaman terbuka untuk pengunjung. Hanya /admin yang butuh login sebagai ADMIN.
// API admin (/api/admin/*) dicek role-nya langsung di route handler.
export default withAuth(
  function middleware(req) {
    if (req.nextauth.token?.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/", req.url));
    }
    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
    pages: { signIn: "/login" },
  }
);

export const config = {
  matcher: ["/admin/:path*"],
};
