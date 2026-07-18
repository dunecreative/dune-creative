import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

// This runs at the Edge before any /admin page or layout renders.
export default withAuth(

  function middleware(req) {
    const { token } = req.nextauth;

    // If user is authenticated but NOT an ADMIN, deny access
    if (token && token.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/admin/login?error=unauthorized", req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      // Only run the middleware function above when the JWT exists
      authorized: ({ token }) => !!token,
    },
    pages: {
      signIn: "/admin/login",
    },
  }

);

export const config = {
  // Protect all /admin/* routes EXCEPT the login page itself
  matcher: ["/admin/((?!login$).*)"],
};