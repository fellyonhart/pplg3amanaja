import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

// Login diwajibkan di /admin; izin per bagian diperiksa ulang di server page/API.
export default withAuth(
  function middleware() {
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
