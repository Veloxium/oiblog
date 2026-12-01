import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
    function middleware(req) {
        const { pathname } = req.nextUrl;

        if (
            pathname.startsWith("/admin-dashboard") &&
            req.nextauth.token?.role !== "admin"
        ) {
            return NextResponse.redirect(new URL("/not-authorized", req.url));
        }
    },
    {
        callbacks: {
            authorized: ({ token }) => !!token,
        },
    }
);

export const config = {
    matcher: ["/buat/:path*", "/admin-dashboard/:path*"],
};