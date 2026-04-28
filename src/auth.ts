import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email = process.env.ADMIN_EMAIL;
        const password = process.env.ADMIN_PASSWORD;
        if (!email || !password) {
          return null;
        }
        const loginEmail = credentials?.email;
        const loginPassword = credentials?.password;
        if (
          typeof loginEmail !== "string" ||
          typeof loginPassword !== "string" ||
          loginEmail !== email ||
          loginPassword !== password
        ) {
          return null;
        }
        return { id: "admin", name: "Admin", email };
      },
    }),
  ],
  pages: {
    signIn: "/admin/login",
  },
  callbacks: {
    authorized({ auth, request }) {
      const path = request.nextUrl.pathname;
      if (path.startsWith("/admin") && path !== "/admin/login") {
        return !!auth?.user;
      }
      return true;
    },
  },
});
