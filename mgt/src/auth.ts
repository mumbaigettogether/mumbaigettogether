import { policyVersion } from "@/lib/policies";
import { takeConsent } from "@/lib/google-consent";
import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { hashPassword } from "@/lib/password";
import { checkPassword, loginState } from "@/lib/login-attempts";
import { getAdminByEmail } from "@/controller/admin.controller";
import Admin from "@/model/admin.model";
import User from "@/model/user.model";
import { validateUserOtpVerificationEmail } from "@/controller/email.controller";
import { createUser, getUserByEmail } from "@/controller/user.controller";

export type GoogleAccount = {
  firstName: string;
  lastName: string;
  email: string;
  isEmailVerified: boolean;
  picture: string;
};

declare module "next-auth" {
  interface User { remember?: boolean }
  interface Session {
    google?: GoogleAccount;
    adminId?: string;
    memberId?: string;
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    validUntil?: number;
    google?: GoogleAccount;
    adminId?: string;
    memberId?: string;
  }
}

class ConsentRequired extends CredentialsSignin {
  code = "consent";
}

class MissingAccount extends CredentialsSignin {
  code = "missing";
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  pages: { signIn: "/signin", error: "/signin" },
  session: { strategy: "jwt" },
  providers: [
    Google,
    Google({
      id: "admin-google",
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
    Credentials({
      id: "admin-login",
      async authorize({ email, password, otp, mode, remember }) {
        if (typeof email !== "string") return null;
        const address = email.trim().toLowerCase();
        const admin = await getAdminByEmail(address);
        if (mode === "otp") {
          if (!admin || typeof otp !== "string" ||
              !await validateUserOtpVerificationEmail(address, otp, false, true)) return null;
        } else {
          if (typeof password !== "string" || !await checkPassword(true, password, admin?.password) || !admin) return null;
          if (!admin.password?.startsWith("$argon2id$")) {
            await Admin.updateOne({ _id: admin._id, password: admin.password }, { $set: { password: await hashPassword(password) } });
          }
        }
        return { id: String(admin._id), email: admin.email, name: admin.firstName, remember: remember === "true" };
      },
    }),
    Credentials({
      async authorize({ email, password, firstName, lastName, mode, otp, remember, acceptedVersion }) {
        if (typeof email !== "string") return null;
        const address = email.trim().toLowerCase();
        let user = await getUserByEmail(address);
        if (mode === "signup" || mode === "otp") {
          const signup = mode === "signup";
          if ((signup || !user || (!user.isEmailVerified && (user.method === "WebApp" || user.policyVersion !== policyVersion))) &&
              acceptedVersion !== policyVersion) throw new ConsentRequired();
          if (typeof otp !== "string" || !await validateUserOtpVerificationEmail(address, otp, signup)) return null;
          if (signup) {
            if (!user || user.isEmailVerified || user.method !== "WebApp" ||
                typeof password !== "string" || !password.trim() || password.length > 1024 ||
                typeof firstName !== "string" || typeof lastName !== "string" ||
                firstName.trim().length < 2 || lastName.trim().length < 2) return null;
            user.firstName = firstName;
            user.lastName = lastName;
            user.password = await hashPassword(password);
          } else if (!user) {
            user = await createUser({ email: address, firstName: "Member", policyVersion, policiesAcceptedAt: new Date(), method: "WebApp", isEmailVerified: true });
          } else if (!user.isEmailVerified) {
            // Never activate a password supplied before the mailbox owner verified it.
            user.password = undefined;
          }
          if (!user.isEmailVerified) {
            if (acceptedVersion === policyVersion) {
              user.policyVersion = policyVersion;
              user.policiesAcceptedAt = new Date();
            }
            user.isEmailVerified = true;
            await user.save();
          }
        } else {
          if (typeof password !== "string") return null;
          const valid = await checkPassword(false, password,
            user?.isEmailVerified && user.method === "WebApp" ? user.password : undefined);
          if (!user || !user.isEmailVerified) throw new MissingAccount();
          if (!valid) return null;
          if (!user.password?.startsWith("$argon2id$")) {
            await User.updateOne({ _id: user._id, password: user.password }, { $set: { password: await hashPassword(password) } });
          }
        }
        return { id: String(user._id), email: user.email, name: user.firstName,
          image: user.picture, remember: remember === "true" };
      },
    }),
  ],
  callbacks: {
    async signIn({ account, profile }) {
      if (account?.provider === "admin-google") {
        if (!profile?.email || profile.email_verified !== true || (await loginState(true)).seconds) return "/admin?error=access";
        const admin = await getAdminByEmail(profile.email.trim().toLowerCase());
        if (!admin) return "/admin?error=access";
      }
      if (account?.provider === "google") {
        if ((await loginState(false)).seconds) return "/signin?error=locked";
        if (!profile?.email || !profile.sub) return false;
        const accepted = await takeConsent();
        const email = profile.email.toLowerCase();
        const existing = await getUserByEmail(email);
        if (existing) return existing.googleId === profile.sub;
        if (!accepted) return "/signin?error=consent";
        await createUser({
          firstName: profile.given_name || profile.name || "Member",
          lastName: profile.family_name ?? "",
          email, isEmailVerified: profile.email_verified === true, picture: profile.picture ?? "",
          method: "Google", googleId: profile.sub, policyVersion, policiesAcceptedAt: new Date(),
        });
      }
      return true;
    },
    async jwt({ token, account, profile, user }) {
      if (account?.provider === "admin-google" || account?.provider === "admin-login") {
        const email = account.provider === "admin-google" ? profile?.email : user.email;
        const admin = email && await getAdminByEmail(email.trim().toLowerCase());
        if (!admin) return null;
        token.adminId = String(admin._id);
        token.validUntil = Date.now() + (user.remember ? 30 * 24 : 12) * 3600000;
      }
      if (account?.provider === "credentials") {
        token.memberId = user.id;
        token.validUntil = Date.now() + (user.remember ? 30 * 24 : 12) * 3600000;
      }
      if (token.validUntil && Date.now() >= token.validUntil) return null;
      if (account?.provider === "google") {
        if (!profile?.email || !profile.sub) return null;
        const google = {
          firstName: profile.given_name || profile.name || "Member",
          lastName: profile.family_name ?? "",
          email: profile.email.toLowerCase(),
          isEmailVerified: profile.email_verified === true,
          picture: profile.picture ?? "",
        };
        const member = await getUserByEmail(google.email);
        if (!member || member.googleId !== profile.sub) return null;
        if (google.isEmailVerified) token.memberId = String(member._id);
        token.google = google;
        token.email = google.email;
      }
      return token;
    },
    session({ session, token }) {
      if (token.validUntil) session.expires = new Date(token.validUntil).toISOString() as typeof session.expires;
      session.adminId = token.adminId;
      session.memberId = token.memberId;
      session.google = token.google;
      return session;
    },
  },
});
