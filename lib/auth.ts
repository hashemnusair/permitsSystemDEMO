import { compare, hashSync } from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import type { TeamMember, AuthUser } from "@/types/permit";

const JWT_SECRET = new TextEncoder().encode(
    process.env.JWT_SECRET || "permits-portal-dev-secret"
);

export const COOKIE_NAME = "permits-session";
export const COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

// Hardcoded team — passwords are bcrypt hashes
// Default password for all users: "permits2024"
const DEFAULT_HASH = hashSync("permits2024", 10);

const TEAM: (TeamMember & { passwordHash: string })[] = [
    {
        id: "1",
        name: "Admin",
        username: "admin",
        role: "admin",
        passwordHash: DEFAULT_HASH,
    },
    {
        id: "2",
        name: "Sarah Johnson",
        username: "sjohnson",
        role: "staff",
        passwordHash: DEFAULT_HASH,
    },
    {
        id: "3",
        name: "Mike Chen",
        username: "mchen",
        role: "staff",
        passwordHash: DEFAULT_HASH,
    },
];

export async function verifyCredentials(
    username: string,
    password: string
): Promise<TeamMember | null> {
    const user = TEAM.find(
        (u) => u.username.toLowerCase() === username.toLowerCase()
    );
    if (!user) return null;

    const valid = await compare(password, user.passwordHash);
    if (!valid) return null;

    return { id: user.id, name: user.name, username: user.username, role: user.role };
}

export async function signJWT(user: TeamMember): Promise<string> {
    const payload: AuthUser = {
        userId: user.id,
        name: user.name,
        role: user.role,
    };

    return new SignJWT(payload as unknown as Record<string, unknown>)
        .setProtectedHeader({ alg: "HS256" })
        .setExpirationTime("7d")
        .setIssuedAt()
        .sign(JWT_SECRET);
}

export async function verifyJWT(token: string): Promise<AuthUser | null> {
    try {
        const { payload } = await jwtVerify(token, JWT_SECRET);
        return {
            userId: payload.userId as string,
            name: payload.name as string,
            role: payload.role as "admin" | "staff",
        };
    } catch {
        return null;
    }
}

export function getTeamMembers(): TeamMember[] {
    return TEAM.map(({ id, name, username, role }) => ({
        id,
        name,
        username,
        role,
    }));
}
