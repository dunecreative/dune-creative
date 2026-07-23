import { getServerSession } from "next-auth";
import { getToken } from "next-auth/jwt";
import { cookies } from "next/headers";
import { authOptions } from "@/lib/auth";

export type AdminSession = {
  user: {
    id: string;
    email?: string | null;
    name?: string | null;
    role: string;
  };
};

/**
 * Reliable admin session check for Server Components and Route Handlers.
 * getServerSession alone often returns null in App Router route handlers.
 */
export async function requireAdmin(): Promise<AdminSession | null> {
  const session = await getServerSession(authOptions);
  if (session?.user?.role === "ADMIN") {
    return session as AdminSession;
  }

  // Try to get token from cookie
  const cookieStore = await cookies();
  const token = await getToken({
    req: {
      cookies: Object.fromEntries(
        cookieStore.getAll().map((c) => [c.name, c.value])
      ),
    } as Parameters<typeof getToken>[0]["req"],
    secret: process.env.NEXTAUTH_SECRET,
  });

  if (!token || token.role !== "ADMIN") {
    return null;
  }

  return {
    user: {
      id: token.id as string,
      email: token.email as string | undefined,
      name: token.name as string | undefined,
      role: token.role as string,
    },  
  };
}
