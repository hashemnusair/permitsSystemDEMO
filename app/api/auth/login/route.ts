import { NextResponse } from "next/server";
import { verifyCredentials, signJWT, COOKIE_NAME, COOKIE_MAX_AGE } from "@/lib/auth";

export async function POST(request: Request) {
    try {
        const { username, password } = await request.json();

        if (!username || !password) {
            return NextResponse.json(
                { error: "Username and password are required" },
                { status: 400 }
            );
        }

        const user = await verifyCredentials(username, password);
        if (!user) {
            return NextResponse.json(
                { error: "Invalid credentials. Try again." },
                { status: 401 }
            );
        }

        const token = await signJWT(user);

        const response = NextResponse.json({
            success: true,
            user: { id: user.id, name: user.name, role: user.role },
        });

        response.cookies.set(COOKIE_NAME, token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: COOKIE_MAX_AGE,
            path: "/",
        });

        return response;
    } catch {
        return NextResponse.json(
            { error: "An unexpected error occurred" },
            { status: 500 }
        );
    }
}
