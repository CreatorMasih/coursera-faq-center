import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import type { AdminRole } from "./types";

function parseAllowlist(raw?: string): string[] {
  return (raw ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function resolveAdminRole(email?: string | null): AdminRole | null {
  if (!email) return null;
  const normalized = email.trim().toLowerCase();

  if (parseAllowlist(process.env.ADMIN_SUPER_EMAILS).includes(normalized)) {
    return "SUPER_ADMIN";
  }
  if (
    parseAllowlist(process.env.ADMIN_EMAILS).includes(normalized) ||
    parseAllowlist(process.env.ADMIN_ZUVY_EMAILS).includes(normalized) ||
    parseAllowlist(process.env.ADMIN_DELL_EMAILS).includes(normalized)
  ) {
    return "ADMIN";
  }
  if (parseAllowlist(process.env.ADMIN_EDITOR_EMAILS).includes(normalized)) {
    return "EDITOR";
  }
  return null;
}

export const isGoogleOAuthConfigured = Boolean(
  process.env.AUTH_GOOGLE_ID?.trim() && process.env.AUTH_GOOGLE_SECRET?.trim()
);

export const isDevAdminLoginEnabled =
  process.env.ENABLE_DEV_ADMIN_LOGIN === "true" &&
  Boolean(process.env.ADMIN_DEV_EMAIL?.trim() && process.env.ADMIN_DEV_PASSWORD?.trim());

const providers = [];

if (isGoogleOAuthConfigured) {
  providers.push(
    Google({
      clientId: process.env.AUTH_GOOGLE_ID!,
      clientSecret: process.env.AUTH_GOOGLE_SECRET!,
    })
  );
}

if (isDevAdminLoginEnabled) {
  providers.push(
    Credentials({
      id: "dev-credentials",
      name: "Development Admin Login",
      credentials: {
        email: { label: "Admin Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email = String(credentials?.email ?? "").trim().toLowerCase();
        const password = String(credentials?.password ?? "");
        const expectedEmail = (process.env.ADMIN_DEV_EMAIL ?? "").trim().toLowerCase();
        const expectedPassword = process.env.ADMIN_DEV_PASSWORD ?? "";

        if (!expectedEmail || !expectedPassword) return null;
        if (email !== expectedEmail || password !== expectedPassword) return null;

        const envRole = (process.env.ADMIN_DEV_ROLE as AdminRole) || "SUPER_ADMIN";
        return {
          id: "dev-admin",
          name: "Local Admin",
          email: expectedEmail,
          role: envRole,
        };
      },
    })
  );
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  providers,
  pages: {
    signIn: "/admin/login",
    error: "/admin/login",
  },
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "dev-credentials") return true;
      return Boolean(resolveAdminRole(user.email));
    },
    async jwt({ token, user }) {
      if (user) {
        const explicitRole = (user as { role?: AdminRole }).role;
        token.role = explicitRole ?? resolveAdminRole(user.email) ?? undefined;
      } else if (!token.role && token.email) {
        token.role = resolveAdminRole(token.email) ?? undefined;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as { role?: AdminRole }).role = token.role as AdminRole | undefined;
      }
      return session;
    },
  },
});
