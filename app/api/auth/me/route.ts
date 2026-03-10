import { NextResponse } from "next/server";
import { verifyJWT, COOKIE_NAME } from "@/lib/auth";

export async function GET(request: Request) {
    const cookieHeader = request.headers.get("cookie") || "";
    const cookies = Object.fromEntries(
        cookieHeader.split("; ").filter(Boolean).map((c) => {
            const [key, ...val] = c.split("=");
            return [key, val.join("=")];
        })
    );

    const token = cookies[COOKIE_NAME];
    if (!token) {
        return NextResponse.json({ user: null });
    }

    const user = await verifyJWT(token);
    return NextResponse.json({ user });
}
