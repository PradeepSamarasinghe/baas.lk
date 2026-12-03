import NextAuth, { type DefaultSession } from "next-auth"

declare module "next-auth" {
  /**
   * Returned by `useSession`, `auth`, contains seed information about the active session.
   */
  interface Session {
    user: {
      id: string;
      role: string | null;
      phone?: string;
    } & DefaultSession["user"]
  }

  interface User {
    id: string;
    role?: string | null;
    phone?: string;
  }
}
