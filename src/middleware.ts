import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const { pathname } = req.nextUrl;
    const { token } = req.nextauth;

    // Redirect user logged in trying to access login or register page
    if (pathname === "/login" || pathname === "/register") {
      if (token) {
        // Redirect ke dashboard sesuai role
        const redirectPath = token.role === "admin" ? "/admin" : "/siswa/daftar-buku";
        return NextResponse.redirect(new URL(redirectPath, req.url));
      }
      return NextResponse.next();
    }

    // Protect routes based on role
    if (pathname.startsWith("/admin") && token?.role !== "admin") {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    if (pathname.startsWith("/siswa") && token?.role !== "peminjam") {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ req, token }) => {
        if (
          req.nextUrl.pathname.startsWith("/admin") ||
          req.nextUrl.pathname.startsWith("/siswa")
        ) {
          return !!token;
        }
        return true;
      },
    },
  }
);

// Apply middleware on specific routes
export const config = {
  matcher: ["/admin/:path*", "/siswa/:path*", "/login", "/register"],
};
