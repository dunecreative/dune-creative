import type { AuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

import { redis } from "@/lib/redis";

const LOGIN_MAX_ATTEMPTS = 5;
const LOGIN_WINDOW_SECONDS = 15 * 60;

async function checkLoginRateLimit(email: string): Promise<boolean> {
  const key = `ratelimit:login:${email}`;
  const current = await redis.incr(key);
  
  if (current === 1) {
    await redis.expire(key, LOGIN_WINDOW_SECONDS);
  }
  
  if (current > LOGIN_MAX_ATTEMPTS) {
    return false;
  }
  
  return true;
}

async function resetLoginRateLimit(email: string) {
  const key = `ratelimit:login:${email}`;
  await redis.del(key);
}



export const authOptions: AuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        // Rate limit: block after 5 failed attempts per 15 min
        if (!(await checkLoginRateLimit(credentials.email))) {
          throw new Error("RATE_LIMITED");
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        });

        if (!user) return null;

        const passwordMatch = await bcrypt.compare(
          credentials.password,
          user.passwordHash
        );

        if (!passwordMatch) return null;

        // Successful login — reset rate limit counter
        await resetLoginRateLimit(credentials.email);

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        };
      },
    }),
  ],

  pages: {
    signIn: "/admin/login",
    error: "/admin/login",
  },

  callbacks: {
    async jwt({ token, user }) {
      // On first sign-in, user object is available — persist id & role into JWT
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },

    async session({ session, token }) {
      // Expose id & role to client via session object
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
      }
      return session;
    },
  },

  session: {
    strategy: "jwt",
  },

  secret: process.env.NEXTAUTH_SECRET,
};
