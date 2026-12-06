import NextAuth, { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { Role } from "@prisma/client";
import { isMasterAdminEmail } from "@/lib/admin-master";

interface CredentialsUser {
  id: string;
  email: string;
  name: string;
  role: Role;
  isMasterAdmin: boolean;
  adminAccess: boolean;
  permissions: string[];
}

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email dan password wajib diisi");
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        });

        if (!user) {
          throw new Error("Email tidak terdaftar");
        }

        const isValid = await bcrypt.compare(credentials.password, user.passwordHash);

        if (!isValid) {
          throw new Error("Password salah");
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          isMasterAdmin: isMasterAdminEmail(user.email),
          adminAccess: user.adminAccess,
          permissions: user.permissions,
        } as CredentialsUser;
      },
    }),
  ],
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        const u = user as CredentialsUser;
        token.id = u.id;
        token.email = u.email;
        token.name = u.name;
        token.role = u.role;
        token.isMasterAdmin = u.isMasterAdmin;
        token.adminAccess = u.adminAccess;
        token.permissions = u.permissions;
      } else if (token.id) {
        const currentUser = await prisma.user.findUnique({
          where: { id: token.id },
          select: { id: true, email: true, name: true, role: true, adminAccess: true, permissions: true },
        });
        if (currentUser) {
          token.id = currentUser.id;
          token.email = currentUser.email;
          token.name = currentUser.name;
          token.role = currentUser.role;
          token.isMasterAdmin = isMasterAdminEmail(currentUser.email);
          token.adminAccess = currentUser.adminAccess;
          token.permissions = currentUser.permissions;
        } else {
          token.id = "";
          token.email = "";
          token.name = "";
          token.role = Role.SISWA;
          token.isMasterAdmin = false;
          token.adminAccess = false;
          token.permissions = [];
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.isMasterAdmin = token.isMasterAdmin;
        session.user.adminAccess = token.adminAccess;
        session.user.permissions = token.permissions;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };