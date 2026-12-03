import NextAuth from "next-auth"
import { PrismaAdapter } from "@auth/prisma-adapter"
import { db } from "@/lib/db"
import Credentials from "next-auth/providers/credentials"
import { normalizeSriLankanPhone } from "@/lib/phone"
import { checkPhoneVerification } from "@/lib/twilio-verify"

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(db),
  session: { strategy: "jwt" },
  pages: {
    signIn: "/auth/login",
  },
  providers: [
    Credentials({
      name: "Phone OTP",
      credentials: {
        phoneNumber: { label: "Phone Number", type: "text" },
        code: { label: "OTP Code", type: "text" },
      },
      async authorize(credentials) {
        if (!credentials?.phoneNumber || !credentials?.code) return null

        const phoneNumber = normalizeSriLankanPhone(credentials.phoneNumber as string)
        const code = credentials.code as string

        if (!phoneNumber || !/^\d{6}$/.test(code)) return null
        if (!(await checkPhoneVerification(phoneNumber, code))) return null

        let user = await db.user.findUnique({ where: { phone: phoneNumber } })

        if (!user) {
          user = await db.user.create({
            data: { phone: phoneNumber },
          })
        }

        return {
          id: user.id,
          phone: user.phone,
          role: user.role, // may be null
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id
        token.role = (user as any).role
      }
      
      if (trigger === "update" && token.id) {
        const currentUser = await db.user.findUnique({
          where: { id: token.id as string },
          select: { role: true },
        })
        token.role = currentUser?.role ?? null
      }
      
      return token
    },
    async session({ session, token }) {
      if (token && session.user) {
        (session.user as any).id = token.id as string
        (session.user as any).role = token.role as string
      }
      return session
    },
  },
})
