import { connection } from "next/server";
import { cache } from "react";
import { SignJWT, jwtVerify } from "jose";
import { auth } from "@/auth";
import { getUserByEmail } from "@/controller/user.controller";

const audience = "mgt:profile";
const issuer = "mgt";

function secret() {
  if (!process.env.AUTH_SECRET) throw new Error("Missing AUTH_SECRET");
  return new TextEncoder().encode(process.env.AUTH_SECRET);
}

export const currentMember = cache(async () => {
  await connection();
  const session = await auth();
  if (!session?.memberId || !session.user?.email) return null;
  const user = await getUserByEmail(session.user.email);
  return user?.isEmailVerified && String(user._id) === session.memberId ? user : null;
});

export function issueToken(id: string) {
  return new SignJWT({ scope: "profile:update" }).setProtectedHeader({ alg: "HS256" })
    .setIssuer(issuer).setAudience(audience).setSubject(id).setIssuedAt()
    .setExpirationTime("5m").sign(secret());
}

type Member = NonNullable<Awaited<ReturnType<typeof currentMember>>>;

export function withBearer(handler: (request: Request, member: Member) => Promise<Response>) {
  return async (request: Request) => {
    const token = request.headers.get("authorization")?.match(/^Bearer (\S+)$/i)?.[1];
    const denied = () => Response.json({ error: "Please sign in again." }, {
      status: 401, headers: { "WWW-Authenticate": "Bearer" },
    });
    if (!token) return denied();
    const verified = await jwtVerify(token, secret(), {
      algorithms: ["HS256"], issuer, audience, requiredClaims: ["exp", "sub"],
    }).catch(() => null);
    if (verified?.payload.scope !== "profile:update") return denied();
    const user = await currentMember();
    if (!user || verified.payload.sub !== String(user._id)) return denied();
    return handler(request, user);
  };
}
