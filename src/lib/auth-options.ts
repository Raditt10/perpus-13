import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Sandi", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email dan sandi harus diisi");
        }

        const user = await prisma.pengguna.findUnique({
          where: { email: credentials.email },
        });

        if (!user || !user.kata_sandi) {
          throw new Error("Pengguna tidak ditemukan");
        }

        const isPasswordValid = await bcrypt.compare(credentials.password, user.kata_sandi);

        if (!isPasswordValid) {
          throw new Error("Sandi salah");
        }

        if (!user.aktif) {
          throw new Error("Akun tidak aktif");
        }

        return {
          id: user.id.toString(),
          email: user.email,
          name: user.nama_lengkap,
          role: user.peran,
        };
      }
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
      allowDangerousEmailAccountLinking: true,
      async profile(profile) {
        // Find or create user from Google profile
        let user = await prisma.pengguna.findUnique({
          where: { email: profile.email || "" },
        });

        if (!user) {
          // Create new user from Google profile
          user = await prisma.pengguna.create({
            data: {
              email: profile.email || "",
              nama_lengkap: profile.name || "Google User",
              kata_sandi: "", // No password for OAuth users
              peran: "anggota", // Default role
              aktif: true,
            },
          });
        }

        return {
          id: user.id.toString(),
          email: user.email,
          name: user.nama_lengkap,
          role: user.peran,
        };
      },
    }),
  ],
  callbacks: {
    async redirect({ url, baseUrl }) {
      // Izinkan redirect ke URL internal (callbackUrl)
      if (url.startsWith("/")) return `${baseUrl}${url}`;
      if (url.startsWith(baseUrl)) return url;
      return `${baseUrl}/siswa/daftar-buku`;
    },
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.role = token.role as string;
        session.user.id = token.id as string;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60, // 1 day
  },
  secret: process.env.NEXTAUTH_SECRET,
};
